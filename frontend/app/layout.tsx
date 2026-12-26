import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "@/context/auth-context";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import "./globals.css";

export const metadata: Metadata = {
  title: "CourseSpace — Discover Courses. Build Your Future.",
  description: "Explore courses, discover new skills, and build your future with CourseSpace.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <SiteHeader />
          <main className="page-shell">{children}</main>
          <SiteFooter />
        </AuthProvider>
      </body>
    </html>
  );
}
