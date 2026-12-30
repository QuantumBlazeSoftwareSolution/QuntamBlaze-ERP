import React from "react";

export interface PasswordResetEmailProps {
  name: string;
  email: string;
  otpCode: string;
  resetUrl: string;
}

export function PasswordResetEmail({
  name,
  email,
  otpCode,
  resetUrl,
}: PasswordResetEmailProps) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <title>Reset Your Quantum Blaze Password</title>
      </head>
      <body
        style={{
          fontFamily:
            "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          backgroundColor: "#0B0F19",
          color: "#F8FAFC",
          margin: 0,
          padding: "40px 20px",
        }}
      >
        <div
          style={{
            maxWidth: "520px",
            margin: "0 auto",
            backgroundColor: "#111827",
            border: "1px solid #1F2937",
            borderRadius: "16px",
            padding: "40px",
          }}
        >
          <div
            style={{
              color: "#10B981",
              fontSize: "22px",
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              marginBottom: "24px",
              textAlign: "center",
            }}
          >
            QUANTUM BLAZE
          </div>

          <h1
            style={{
              fontSize: "20px",
              fontWeight: 700,
              color: "#FFFFFF",
              marginTop: 0,
              marginBottom: "16px",
              textAlign: "center",
            }}
          >
            Password Reset Request
          </h1>

          <p
            style={{
              fontSize: "14px",
              lineHeight: 1.6,
              color: "#9CA3AF",
              marginBottom: "24px",
              textAlign: "center",
            }}
          >
            Hi {name}, we received a request to reset the password for{" "}
            <span style={{ color: "#E5E7EB", fontWeight: 600 }}>{email}</span>. Use the
            verification code below to complete your reset. This code expires in 15 minutes.
          </p>

          <div
            style={{
              backgroundColor: "#1F2937",
              border: "1px solid #374151",
              borderRadius: "12px",
              padding: "20px",
              textAlign: "center",
              marginBottom: "28px",
            }}
          >
            <p
              style={{
                marginTop: 0,
                marginBottom: "8px",
                fontSize: "11px",
                color: "#9CA3AF",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}
            >
              Your OTP Code
            </p>
            <div
              style={{
                fontFamily: "'Courier New', Courier, monospace",
                fontSize: "34px",
                fontWeight: 800,
                letterSpacing: "0.25em",
                color: "#10B981",
                margin: 0,
              }}
            >
              {otpCode}
            </div>
          </div>

          <div style={{ textAlign: "center", marginBottom: "28px" }}>
            <a
              href={resetUrl}
              style={{
                display: "inline-block",
                backgroundColor: "#10B981",
                color: "#FFFFFF",
                textDecoration: "none",
                fontWeight: 600,
                fontSize: "14px",
                padding: "12px 28px",
                borderRadius: "8px",
              }}
            >
              Verify and Reset Password
            </a>
          </div>

          <p
            style={{
              fontSize: "12px",
              color: "#6B7280",
              textAlign: "center",
              marginBottom: 0,
            }}
          >
            If you didn&apos;t request a password reset, you can safely ignore this email.
          </p>

          <div
            style={{
              fontSize: "11px",
              color: "#4B5563",
              textAlign: "center",
              borderTop: "1px solid #1F2937",
              paddingTop: "20px",
              marginTop: "28px",
            }}
          >
            Quantum Blaze ERP · Secure Identity Services
          </div>
        </div>
      </body>
    </html>
  );
}
