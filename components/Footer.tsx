import Link from "next/link";
import { Wrench, Mail } from "lucide-react";
import { GithubIcon, XIcon } from "./icons";

const linkColumns = [
    { label: "Home", href: "#home" },
    { label: "Tools", href: "#tools" },
    { label: "Categories", href: "#categories" },
    { label: "Privacy", href: "#privacy" },
];

export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer-inner">
                <div className="footer-col footer-brand">
                    <Link href="#home" className="navbar-logo" aria-label="aletkutusu.dev home">
            <span className="navbar-logo-icon" aria-hidden="true">
              <Wrench size={18} strokeWidth={2.25} />
            </span>
                        <span className="navbar-logo-text">aletkutusu.dev</span>
                    </Link>
                    <p className="footer-desc">
                        Free, fast and simple online tools for everyday tasks — no
                        sign-up, no clutter.
                    </p>
                </div>

                <div className="footer-col">
                    <h4 className="footer-heading">Links</h4>
                    <ul className="footer-list">
                        {linkColumns.map((link) => (
                            <li key={link.label}>
                                <a href={link.href} className="footer-link">
                                    {link.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="footer-col">
                    <h4 className="footer-heading">Social</h4>
                    <ul className="footer-list">
                        <li>
                            <a
                            href="https://github.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="footer-link"
                            >
                            <GithubIcon size={16} />
                            <span>GitHub</span>
                        </a>
                    </li>
                    <li>
                        <a
                        href="https://twitter.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="footer-link" >
                        <XIcon size={16} />
                        <span>X</span>
                    </a>
                </li>
                <li>
                    <a href="mailto:hello@aletkutusu.dev" className="footer-link">
                        <Mail size={16} aria-hidden="true" />
                        <span>Contact</span>
                    </a>
                </li>
            </ul>
        </div>
</div>

    <div className="footer-bottom">
        <p>© 2026 aletkutusu.dev</p>
        <p>Made with ❤️ using Next.js</p>
    </div>
</footer>
);
}