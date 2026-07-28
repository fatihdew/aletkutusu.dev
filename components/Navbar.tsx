"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Wrench, Moon, Sun } from "lucide-react";
import { GithubIcon } from "./icons";

const navLinks = [
    { label: "Ana Sayfa", href: "/#home" },
    { label: "Araçlar", href: "/#tools" },
    { label: "Kategoriler", href: "/#categories" },
    { label: "Hakkında", href: "/#about" },
];

export default function Navbar() {
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem("theme");
        const prefersDark = window.matchMedia(
            "(prefers-color-scheme: dark)"
        ).matches;
        const dark = stored ? stored === "dark" : prefersDark;
        // The initial client-only theme must be synchronized with localStorage.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsDark(dark);
        document.documentElement.classList.toggle("dark", dark);
    }, []);

    function toggleTheme() {
        setIsDark((prev) => {
            const next = !prev;
            document.documentElement.classList.toggle("dark", next);
            localStorage.setItem("theme", next ? "dark" : "light");
            return next;
        });
    }

    return (
        <header className="navbar">
            <div className="navbar-inner">
                <Link href="/#home" className="navbar-logo" aria-label="aletkutusu.dev ana sayfa">
          <span className="navbar-logo-icon" aria-hidden="true">
            <Wrench size={18} strokeWidth={2.25} />
          </span>
                    <span className="navbar-logo-text">aletkutusu.dev</span>
                </Link>

                <nav className="navbar-links" aria-label="Ana menü">
                    {navLinks.map((link) => (
                        <a key={link.label} href={link.href} className="navbar-link">
                            {link.label}
                        </a>
                    ))}
                </nav>

                <div className="navbar-actions">
                    <a
                    href="https://github.com/fatihdew/aletkutusu.dev.git"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost navbar-github"
                    >
                    <GithubIcon size={17} />
                    <span>GitHub</span>
                </a>
                <button
                    type="button"
                    className="icon-btn"
                    aria-label={isDark ? "Açık temaya geç" : "Koyu temaya geç"}
                    aria-pressed={isDark}
                    onClick={toggleTheme}
                >
                    {isDark ? (
                        <Sun size={18} aria-hidden="true" />
                    ) : (
                        <Moon size={18} aria-hidden="true" />
                    )}
                </button>
            </div>
        </div>
</header>
);
}
