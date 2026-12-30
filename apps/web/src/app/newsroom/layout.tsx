import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Public Newsroom | Open Newsroom",
  description: "Read published stories, explore newsroom topics and search independent publications in Arabic and English.",
  alternates: { canonical: "/newsroom/" },
  openGraph: {
    title: "Public Newsroom | Open Newsroom",
    description: "Published stories and newsroom topics in one open publishing experience.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function PublicNewsroomLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
