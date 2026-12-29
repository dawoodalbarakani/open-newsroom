import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Open Newsroom — Official stories, clearly told",
  description: "An open-source newsroom and editorial publishing platform.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}
