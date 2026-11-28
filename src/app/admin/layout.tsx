import type { Metadata } from "next";

// El panel no se muestra en Google.
export const metadata: Metadata = { title: "Panel · Gab Secondhand", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
