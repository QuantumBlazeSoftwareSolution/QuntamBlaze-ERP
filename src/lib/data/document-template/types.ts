export interface PermanentSubCategoryItem {
  name: string;
  subtitle: string;
  description?: string;
}

export interface MasterCategoryDefinition {
  name: string;
  description: string;
  icon: string;
  color: string;
  subCategories: PermanentSubCategoryItem[];
}
