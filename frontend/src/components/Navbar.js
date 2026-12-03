"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAuth } from "@/components/AuthProvider";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/journal", label: "Journal" },
  { href: "/history", label: "History" },

  { href: "/goals", label: "Goals" },
  // { href: "/weight", label: "Weight" },
];

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link href="/" className="brand" aria-label="NutriTrack home">
          <span className="brand-mark" aria-hidden="true">
            N
          </span>
          <span className="brand-text">NutriTrack</span>
        </Link>

        <nav className="nav-links">
          {!loading && user && (
            <>
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={pathname === item.href ? "active" : ""}
                >
                  {item.label}
                </Link>
              ))}
              <span className="muted small nav-user">Hi, {user.name}</span>
              <button className="btn btn-small" onClick={logout}>
                Logout
              </button>
            </>
          )}

          {!loading && !user && (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
