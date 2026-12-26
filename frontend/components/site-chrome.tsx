"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { BookOpen, GraduationCap, LogOut, Menu, X, UserRound } from "lucide-react";
import { useAuth } from "@/context/auth-context";

function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <Link className={footer ? "brand footer-brand" : "brand"} href="/" aria-label="CourseSpace home">
      <GraduationCap className="brand-mark" size={34} strokeWidth={2.1} aria-hidden="true" />
      <span>CourseSpace</span>
    </Link>
  );
}

export function SiteHeader() {
  const { user, isLoading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const signOut = async () => {
    setSigningOut(true);
    try {
      await logout();
      router.push("/");
    } finally {
      setSigningOut(false);
      setMenuOpen(false);
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="container nav-inner">
        <Brand />
        <nav className={menuOpen ? "nav-links nav-links-open" : "nav-links"} aria-label="Main navigation">
          <Link className={pathname === "/" ? "nav-link active" : "nav-link"} href="/#courses" onClick={closeMenu}><BookOpen size={16} /> Explore Courses</Link>
          <Link className={pathname === "/my-learning" ? "nav-link active" : "nav-link"} href="/my-learning" onClick={closeMenu}><UserRound size={16} /> My Learning</Link>
        </nav>
        <div className="nav-actions">
          {isLoading ? (
            <span className="nav-loading" aria-label="Loading account" />
          ) : user ? (
            <>
              <Link className="account-chip" href="/my-learning">
                <span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span>
                <span className="account-name">{user.name.split(" ")[0]}</span>
              </Link>
              <button className="login-link signout-link" type="button" onClick={signOut} disabled={signingOut}>
                <LogOut size={15} /> {signingOut ? "Signing out..." : "Sign out"}
              </button>
            </>
          ) : (
            <>
              <Link className="login-link" href="/login">Login</Link>
              <Link className="signup-btn" href="/signup">Sign Up</Link>
            </>
          )}
        </div>
        <button className="mobile-menu-toggle" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <Brand footer />
        <span className="footer-divider" />
        <nav className="footer-links" aria-label="Footer navigation">
          <Link href="/#courses"><BookOpen size={14} /> Explore Courses</Link>
          <Link href="/my-learning"><UserRound size={14} /> My Learning</Link>
        </nav>
        <div className="footer-legal">
          <span>Learn something meaningful, every day.</span>
          <span>© {new Date().getFullYear()} CourseSpace</span>
        </div>
      </div>
    </footer>
  );
}
