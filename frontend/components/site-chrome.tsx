"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/auth-context";

function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <Link className={footer ? "brand footer-brand" : "brand"} href="/" aria-label="CourseSpace home">
      <svg className="brand-mark" viewBox="0 0 48 38" aria-hidden="true">
        <path d="M1 12.2 23.7 2.6 47 12.2 24 22.1 1 12.2Z" fill="currentColor" />
        <path d="M8.2 17.2 24 24l15.6-6.8v8.2c-8.3 7.8-22.8 7.8-31.4 0v-8.2Z" fill="currentColor" />
        <path d="M42.8 14.1v10.3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="42.8" cy="26.5" r="2.1" fill="currentColor" />
      </svg>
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
          <Link className={pathname === "/" ? "nav-link active" : "nav-link"} href="/#courses" onClick={closeMenu}>Explore Courses</Link>
          <Link className={pathname === "/my-learning" ? "nav-link active" : "nav-link"} href="/my-learning" onClick={closeMenu}>My Learning</Link>
          <Link className="nav-link" href="/#about" onClick={closeMenu}>About</Link>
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
                {signingOut ? "Signing out..." : "Sign out"}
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
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer" id="about">
      <div className="container footer-inner">
        <Brand footer />
        <span className="footer-divider" />
        <nav className="footer-links" aria-label="Footer navigation">
          <Link href="/#courses">Explore Courses</Link>
          <Link href="/my-learning">My Learning</Link>
          <Link href="/#about">About</Link>
        </nav>
        <div className="footer-legal">
          <span>Learn something meaningful, every day.</span>
          <span>© {new Date().getFullYear()} CourseSpace</span>
        </div>
      </div>
    </footer>
  );
}
