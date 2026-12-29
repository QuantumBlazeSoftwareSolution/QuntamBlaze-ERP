"use server";

import { db } from "@/lib/db";
import {
  templateCategories,
  templateSubCategories,
  templateFiles,
  TemplateCategory,
  TemplateSubCategory,
  TemplateFile,
} from "@/lib/db/schema/documentTemplates";
import { eq, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import {
  getGoogleDriveStatusAction,
  createBaseFolderAction,
} from "./gdriveActions";
import {
  listGoogleDriveFolders,
  createGoogleDriveFolder,
  uploadFileToGoogleDrive,
  grantAnyoneWithLinkPermission,
  getGoogleDriveFileLinks,
  deleteGoogleDriveFile,
} from "@/lib/services/gdrive";

import {
  PERMANENT_MAIN_CATEGORIES,
  MASTER_DOCUMENT_CATEGORIES,
  isPermanentMainCategory,
  isPermanentSubCategory,
} from "@/lib/data/document-template/main-categories";
import { EMPLOYEE_MANAGEMENT_SUB_CATEGORIES } from "@/lib/data/document-template/employee-management";

export interface SubCategoryWithStats extends TemplateSubCategory {
  fileCount: number;
  files: TemplateFile[];
  isPermanent?: boolean;
}

export interface CategoryWithStats extends TemplateCategory {
  subCategoryCount: number;
  fileCount: number;
  subCategories: SubCategoryWithStats[];
  isPermanent?: boolean;
}

/**
 * Validates and ensures all 24+ permanent categories and their sub-categories exist without duplicates.
 */
async function ensurePermanentTemplatesSeeded(): Promise<void> {
  try {
    const existingCats = await db.select().from(templateCategories);
    const existingSubs = await db.select().from(templateSubCategories);

    for (const mainCat of PERMANENT_MAIN_CATEGORIES) {
      let targetCat = existingCats.find(
        (c) => c.name.trim().toLowerCase() === mainCat.name.trim().toLowerCase()
      );

      if (!targetCat) {
        const catId = `CAT-${mainCat.name.toUpperCase().replace(/[^A-Z0-9]/g, "_")}`;
        const newCat: TemplateCategory = {
          id: catId,
          name: mainCat.name.trim(),
          description: mainCat.description,
          icon: mainCat.icon || "Folder",
          color: mainCat.color || "#10B981",
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        await db.insert(templateCategories).values(newCat);
        targetCat = newCat;
        existingCats.push(newCat);
      }

      // 1. Employee Subcategories
      if (targetCat.name.trim().toLowerCase() === "employee") {
        const catSubs = existingSubs.filter((s) => s.categoryId === targetCat!.id);

        for (const sub of EMPLOYEE_MANAGEMENT_SUB_CATEGORIES) {
          const matchSub = catSubs.find(
            (s) => s.name.trim().toLowerCase() === sub.name.trim().toLowerCase()
          );

          if (!matchSub) {
            const subId = `SUB-${Date.now().toString(36).toUpperCase()}-${Math.random()
              .toString(36)
              .substring(2, 6)
              .toUpperCase()}`;

            const newSub: TemplateSubCategory = {
              id: subId,
              categoryId: targetCat.id,
              name: sub.name.trim(),
              subtitle: sub.subtitle.trim(),
              description: sub.description || null,
              createdAt: new Date(),
              updatedAt: new Date(),
            };
            await db.insert(templateSubCategories).values(newSub);
            existingSubs.push(newSub);
          }
        }
      } else {
        // 2. Master Checklist Categories Subcategories (24 Categories)
        const masterDef = MASTER_DOCUMENT_CATEGORIES.find(
          (m) => m.name.trim().toLowerCase() === targetCat!.name.trim().toLowerCase()
        );

        if (masterDef && masterDef.subCategories) {
          const catSubs = existingSubs.filter((s) => s.categoryId === targetCat!.id);

          for (const sub of masterDef.subCategories) {
            const matchSub = catSubs.find(
              (s) => s.name.trim().toLowerCase() === sub.name.trim().toLowerCase()
            );

            if (!matchSub) {
              const subId = `SUB-${Date.now().toString(36).toUpperCase()}-${Math.random()
                .toString(36)
                .substring(2, 6)
                .toUpperCase()}`;

              const newSub: TemplateSubCategory = {
                id: subId,
                categoryId: targetCat.id,
                name: sub.name.trim(),
                subtitle: sub.subtitle.trim(),
                description: sub.description || null,
                createdAt: new Date(),
                updatedAt: new Date(),
              };
              await db.insert(templateSubCategories).values(newSub);
              existingSubs.push(newSub);
            }
          }
        }
      }
    }
  } catch (err) {
    console.error("Error ensuring permanent templates are seeded:", err);
  }
}

/**
 * Resolves or creates the 'template-documents' folder inside the ERP Base Sync Folder on Google Drive.
 */
async function getOrCreateTemplatesBaseFolder(): Promise<string> {
  const status = await getGoogleDriveStatusAction();
  if (!status.success || !status.isConnected) {
    throw new Error(
      "Google Drive is not connected. Please connect Google Drive in Settings -> Integrations first."
    );
  }

  let baseFolderId = status.baseFolder?.baseFolderId;
  if (!baseFolderId) {
    // If no base folder was set, auto-create default 'QuantumBlaze_ERP_Storage'
    const created = await createBaseFolderAction("QuantumBlaze_ERP_Storage");
    if (!created.success || !created.folderId) {
      throw new Error("Could not initialize master Google Drive base folder.");
    }
    baseFolderId = created.folderId;
  }

  // Look for existing 'template-documents' subfolder
  const folders = await listGoogleDriveFolders(baseFolderId);
  const existingFolder = folders.find(
    (f: any) => f.name.toLowerCase() === "template-documents"
  );
  if (existingFolder) {
    return existingFolder.id;
  }

  // Create 'template-documents' subfolder inside base folder
  const newFolder = await createGoogleDriveFolder(
    "template-documents",
    baseFolderId
  );
  return newFolder.id;
}

/**
 * Resolves or creates category-specific folder inside 'template-documents'
 */
async function getOrCreateCategoryFolder(categoryName: string): Promise<string> {
  const templatesRootId = await getOrCreateTemplatesBaseFolder();
  const folders = await listGoogleDriveFolders(templatesRootId);

  const cleanName = categoryName.trim();
  const existing = folders.find(
    (f: any) => f.name.toLowerCase() === cleanName.toLowerCase()
  );
  if (existing) {
    return existing.id;
  }

  const created = await createGoogleDriveFolder(cleanName, templatesRootId);
  return created.id;
}

/**
 * Resolves or creates subcategory folder inside 'template-documents/[categoryName]/[subCategoryName]'
 */
async function getOrCreateSubCategoryFolder(
  categoryName: string,
  subCategoryName: string
): Promise<string> {
  const categoryFolderId = await getOrCreateCategoryFolder(categoryName);
  const folders = await listGoogleDriveFolders(categoryFolderId);

  const cleanSubName = subCategoryName.trim();
  const existing = folders.find(
    (f: any) => f.name.toLowerCase() === cleanSubName.toLowerCase()
  );
  if (existing) {
    return existing.id;
  }

  const created = await createGoogleDriveFolder(cleanSubName, categoryFolderId);
  return created.id;
}

/**
 * Retrieves all template categories with their subcategories and files.
 */
export async function getTemplateCategoriesAction(): Promise<{
  success: boolean;
  categories: CategoryWithStats[];
  error?: string;
}> {
  try {
    // Validate and seed permanent categories & subcategories if missing
    await ensurePermanentTemplatesSeeded();

    const categories = await db
      .select()
      .from(templateCategories)
      .orderBy(desc(templateCategories.createdAt));

    const subCategories = await db
      .select()
      .from(templateSubCategories)
      .orderBy(desc(templateSubCategories.createdAt));

    const files = await db
      .select()
      .from(templateFiles)
      .orderBy(desc(templateFiles.createdAt));

    const categoriesWithStats: CategoryWithStats[] = categories.map((cat) => {
      const isPermanentCat = isPermanentMainCategory(cat.name);
      const catSubCategories = subCategories.filter(
        (sub) => sub.categoryId === cat.id
      );

      let catTotalFiles = 0;

      const subCategoriesWithStats: SubCategoryWithStats[] = catSubCategories.map(
        (sub) => {
          const isPermSub =
            isPermanentCat && isPermanentSubCategory(cat.name, sub.name);

          const subFiles = files.filter((f) => f.subCategoryId === sub.id);
          catTotalFiles += subFiles.length;
          return {
            ...sub,
            fileCount: subFiles.length,
            files: subFiles,
            isPermanent: isPermSub,
          };
        }
      );

      // Sort subcategories alphabetically A-Z by name
      subCategoriesWithStats.sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
      );

      return {
        ...cat,
        subCategoryCount: catSubCategories.length,
        fileCount: catTotalFiles,
        subCategories: subCategoriesWithStats,
        isPermanent: isPermanentCat,
      };
    });

    // Sort main categories alphabetically A-Z by name
    categoriesWithStats.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
    );

    return { success: true, categories: categoriesWithStats };
  } catch (error: any) {
    console.error("Failed to load template categories:", error);
    return {
      success: false,
      categories: [],
      error: error.message || "Failed to load categories.",
    };
  }
}

/**
 * Creates a brand new main template category (e.g. Employee, Sales, Projects).
 */
export async function createTemplateCategoryAction(formData: {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
}): Promise<{ success: boolean; category?: TemplateCategory; error?: string }> {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
      throw new Error("Unauthorized. Please log in.");
    }

    if (!formData.name?.trim()) {
      throw new Error("Category name is required.");
    }

    const id = `CAT-${Date.now().toString(36).toUpperCase()}`;

    const newCategory: TemplateCategory = {
      id,
      name: formData.name.trim(),
      description: formData.description?.trim() || null,
      icon: formData.icon || "Folder",
      color: formData.color || "#10B981",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.insert(templateCategories).values(newCategory);

    // Asynchronously create the Google Drive category folder
    try {
      await getOrCreateCategoryFolder(formData.name);
    } catch (gErr) {
      console.warn("Google Drive folder creation deferred:", gErr);
    }

    revalidatePath("/dashboard/templates");
    return { success: true, category: newCategory };
  } catch (error: any) {
    console.error("Failed to create template category:", error);
    return {
      success: false,
      error: error.message || "Failed to create category.",
    };
  }
}

/**
 * Updates an existing main template category.
 */
export async function updateTemplateCategoryAction(
  id: string,
  formData: {
    name: string;
    description?: string;
    icon?: string;
    color?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
      throw new Error("Unauthorized. Please log in.");
    }

    if (!formData.name?.trim()) {
      throw new Error("Category name cannot be empty.");
    }

    await db
      .update(templateCategories)
      .set({
        name: formData.name.trim(),
        description: formData.description?.trim() || null,
        icon: formData.icon || "Folder",
        color: formData.color || "#10B981",
        updatedAt: new Date(),
      })
      .where(eq(templateCategories.id, id));

    revalidatePath("/dashboard/templates");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to update template category:", error);
    return {
      success: false,
      error: error.message || "Failed to update category.",
    };
  }
}

/**
 * Deletes a main template category and all its subcategories & files.
 */
export async function deleteTemplateCategoryAction(
  id: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
      throw new Error("Unauthorized. Please log in.");
    }

    const catRecords = await db
      .select()
      .from(templateCategories)
      .where(eq(templateCategories.id, id))
      .limit(1);

    if (catRecords.length > 0 && isPermanentMainCategory(catRecords[0].name)) {
      throw new Error(
        `"${catRecords[0].name}" is a permanent system template category and cannot be deleted.`
      );
    }

    // Find all files in category
    const files = await db
      .select()
      .from(templateFiles)
      .where(eq(templateFiles.categoryId, id));

    // Try deleting from Google Drive
    for (const file of files) {
      if (file.gdriveFileId) {
        try {
          await deleteGoogleDriveFile(file.gdriveFileId);
        } catch (gErr) {
          console.warn("Could not delete file from Google Drive:", gErr);
        }
      }
    }

    // Delete category from database (cascade deletes subcategories and files)
    await db.delete(templateCategories).where(eq(templateCategories.id, id));

    revalidatePath("/dashboard/templates");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete template category:", error);
    return {
      success: false,
      error: error.message || "Failed to delete category.",
    };
  }
}

/**
 * Creates a Sub Category inside a Main Category (e.g. "Offer Letter" inside "Employee").
 */
export async function createTemplateSubCategoryAction(formData: {
  categoryId: string;
  name: string;
  subtitle?: string;
  description?: string;
}): Promise<{ success: boolean; subCategory?: TemplateSubCategory; error?: string }> {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
      throw new Error("Unauthorized. Please log in.");
    }

    if (!formData.categoryId) {
      throw new Error("Main Category ID is required.");
    }

    if (!formData.name?.trim()) {
      throw new Error("Sub category name is required.");
    }

    const catRecords = await db
      .select()
      .from(templateCategories)
      .where(eq(templateCategories.id, formData.categoryId))
      .limit(1);

    if (catRecords.length === 0) {
      throw new Error("Main category not found.");
    }

    const category = catRecords[0];
    const id = `SUB-${Date.now().toString(36).toUpperCase()}`;

    const newSubCategory: TemplateSubCategory = {
      id,
      categoryId: formData.categoryId,
      name: formData.name.trim(),
      subtitle: formData.subtitle?.trim() || null,
      description: formData.description?.trim() || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.insert(templateSubCategories).values(newSubCategory);

    // Asynchronously create the Google Drive subfolder: template-documents/[category]/[subCategory]
    try {
      await getOrCreateSubCategoryFolder(category.name, formData.name);
    } catch (gErr) {
      console.warn("Google Drive subfolder creation deferred:", gErr);
    }

    revalidatePath("/dashboard/templates");
    return { success: true, subCategory: newSubCategory };
  } catch (error: any) {
    console.error("Failed to create template sub category:", error);
    return {
      success: false,
      error: error.message || "Failed to create sub category.",
    };
  }
}

/**
 * Updates an existing subcategory.
 */
export async function updateTemplateSubCategoryAction(
  id: string,
  formData: {
    name: string;
    subtitle?: string;
    description?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
      throw new Error("Unauthorized. Please log in.");
    }

    const subRecords = await db
      .select({
        sub: templateSubCategories,
        categoryName: templateCategories.name,
      })
      .from(templateSubCategories)
      .leftJoin(
        templateCategories,
        eq(templateSubCategories.categoryId, templateCategories.id)
      )
      .where(eq(templateSubCategories.id, id))
      .limit(1);

    if (
      subRecords.length > 0 &&
      isPermanentSubCategory(
        subRecords[0].categoryName || "",
        subRecords[0].sub.name
      )
    ) {
      throw new Error(
        `"${subRecords[0].sub.name}" is a permanent template subcategory and cannot be modified.`
      );
    }

    if (!formData.name?.trim()) {
      throw new Error("Sub category name cannot be empty.");
    }

    await db
      .update(templateSubCategories)
      .set({
        name: formData.name.trim(),
        subtitle: formData.subtitle?.trim() || null,
        description: formData.description?.trim() || null,
        updatedAt: new Date(),
      })
      .where(eq(templateSubCategories.id, id));

    revalidatePath("/dashboard/templates");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to update template sub category:", error);
    return {
      success: false,
      error: error.message || "Failed to update sub category.",
    };
  }
}

/**
 * Deletes a subcategory and all associated template files.
 */
export async function deleteTemplateSubCategoryAction(
  id: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
      throw new Error("Unauthorized. Please log in.");
    }

    const subRecords = await db
      .select({
        sub: templateSubCategories,
        categoryName: templateCategories.name,
      })
      .from(templateSubCategories)
      .leftJoin(
        templateCategories,
        eq(templateSubCategories.categoryId, templateCategories.id)
      )
      .where(eq(templateSubCategories.id, id))
      .limit(1);

    if (
      subRecords.length > 0 &&
      isPermanentSubCategory(
        subRecords[0].categoryName || "",
        subRecords[0].sub.name
      )
    ) {
      throw new Error(
        `"${subRecords[0].sub.name}" is a permanent system template subcategory and cannot be deleted.`
      );
    }

    // Find all files in subcategory
    const files = await db
      .select()
      .from(templateFiles)
      .where(eq(templateFiles.subCategoryId, id));

    // Try deleting from Google Drive
    for (const file of files) {
      if (file.gdriveFileId) {
        try {
          await deleteGoogleDriveFile(file.gdriveFileId);
        } catch (gErr) {
          console.warn("Could not delete file from Google Drive:", gErr);
        }
      }
    }

    // Delete subcategory from DB (cascade deletes files)
    await db.delete(templateSubCategories).where(eq(templateSubCategories.id, id));

    revalidatePath("/dashboard/templates");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete template sub category:", error);
    return {
      success: false,
      error: error.message || "Failed to delete sub category.",
    };
  }
}

/**
 * Uploads a template file (PDF or DOCX or Other) to Google Drive and registers it under a Sub Category.
 */
export async function uploadTemplateFileAction(
  subCategoryId: string,
  formData: FormData
): Promise<{ success: boolean; file?: TemplateFile; error?: string }> {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
      throw new Error("Unauthorized. Please log in.");
    }

    // Check subcategory and its parent main category
    const subCatRecords = await db
      .select()
      .from(templateSubCategories)
      .where(eq(templateSubCategories.id, subCategoryId))
      .limit(1);

    if (subCatRecords.length === 0) {
      throw new Error("Target sub category not found.");
    }
    const subCategory = subCatRecords[0];

    const catRecords = await db
      .select()
      .from(templateCategories)
      .where(eq(templateCategories.id, subCategory.categoryId))
      .limit(1);

    if (catRecords.length === 0) {
      throw new Error("Parent category not found.");
    }
    const parentCategory = catRecords[0];

    const file = formData.get("file") as File;
    if (!file) {
      throw new Error("No file uploaded.");
    }

    const customName = (formData.get("name") as string) || file.name;
    const lowerName = file.name.toLowerCase();

    let fileType: "pdf" | "docx" | "other" = "other";
    if (lowerName.endsWith(".pdf") || file.type === "application/pdf") {
      fileType = "pdf";
    } else if (
      lowerName.endsWith(".docx") ||
      lowerName.endsWith(".doc") ||
      file.type.includes("wordprocessing") ||
      file.type.includes("msword")
    ) {
      fileType = "docx";
    }

    // Read buffer
    const arrayBuffer = await file.arrayBuffer();

    // Resolve Google Drive target folder: 'template-documents/[category.name]/[subCategory.name]'
    const targetFolderId = await getOrCreateSubCategoryFolder(
      parentCategory.name,
      subCategory.name
    );

    // Upload to Google Drive
    const uploadRes = await uploadFileToGoogleDrive(
      file.name,
      file.type || "application/octet-stream",
      arrayBuffer,
      targetFolderId
    );

    // Make viewable by link
    try {
      await grantAnyoneWithLinkPermission(uploadRes.id);
    } catch (permErr) {
      console.warn("Could not set anyone-with-link permission:", permErr);
    }

    // Get web links
    let links = {
      webViewLink: `https://drive.google.com/file/d/${uploadRes.id}/view`,
      webContentLink: `https://drive.google.com/uc?export=download&id=${uploadRes.id}`,
    };
    try {
      const fetchedLinks = await getGoogleDriveFileLinks(uploadRes.id);
      if (fetchedLinks.webViewLink) links.webViewLink = fetchedLinks.webViewLink;
      if (fetchedLinks.webContentLink) links.webContentLink = fetchedLinks.webContentLink;
    } catch (linkErr) {
      console.warn("Could not fetch file links from Google Drive API:", linkErr);
    }

    const fileId = `TMP-${Date.now().toString(36).toUpperCase()}`;

    const newTemplateFile: TemplateFile = {
      id: fileId,
      subCategoryId: subCategory.id,
      categoryId: parentCategory.id,
      name: customName.trim(),
      fileType,
      fileSize: file.size,
      mimeType: file.type || "application/octet-stream",
      gdriveFileId: uploadRes.id,
      webViewLink: links.webViewLink,
      downloadLink: links.webContentLink,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.insert(templateFiles).values(newTemplateFile);

    revalidatePath("/dashboard/templates");
    return { success: true, file: newTemplateFile };
  } catch (error: any) {
    console.error("Failed to upload template file:", error);
    return {
      success: false,
      error: error.message || "Failed to upload file.",
    };
  }
}

/**
 * Deletes a single template file from database and Google Drive.
 */
export async function deleteTemplateFileAction(
  fileId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
      throw new Error("Unauthorized. Please log in.");
    }

    const fileRecords = await db
      .select()
      .from(templateFiles)
      .where(eq(templateFiles.id, fileId))
      .limit(1);

    if (fileRecords.length === 0) {
      throw new Error("File not found.");
    }

    const file = fileRecords[0];

    // Delete in Google Drive
    if (file.gdriveFileId) {
      try {
        await deleteGoogleDriveFile(file.gdriveFileId);
      } catch (gErr) {
        console.warn("Could not delete file from Google Drive:", gErr);
      }
    }

    // Delete from DB
    await db.delete(templateFiles).where(eq(templateFiles.id, fileId));

    revalidatePath("/dashboard/templates");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete template file:", error);
    return {
      success: false,
      error: error.message || "Failed to delete file.",
    };
  }
}
