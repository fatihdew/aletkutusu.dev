"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Wrench, Moon, Sun } from "lucide-react";
import { GithubIcon } from "./icons";

const navLinks = [
    { label: "Home", href: "#home" },
    { label: "Tools", href: "#tools" },
    { label: "Categories", href: "#categories" },
    { label: "About", href: "#about" },
];

export default function Navbar() {
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem("theme");
        const prefersDark = window.matchMedia(
            "(prefers-color-scheme: dark)"
        ).matches;
        const dark = stored ? stored === "dark" : prefersDark;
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
                <Link href="#home" className="navbar-logo" aria-label="aletkutusu.dev home">
          <span className="navbar-logo-icon" aria-hidden="true">
            <Wrench size={18} strokeWidth={2.25} />
          </span>
                    <span className="navbar-logo-text font-display">aletkutusu.dev</span>
                </Link>

                <nav className="navbar-links" aria-label="Primary navigation">
                    {navLinks.map((link) => (
                        <a key={link.label} href={link.href} className="navbar-link">
                            {link.label}
                        </a>
                    ))}
                </nav>

                <div className="navbar-actions">
                    <a
                    href="https://github.com"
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
                    aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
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