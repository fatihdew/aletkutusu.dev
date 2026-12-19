import Link from "next/link";
import { Wrench, Mail } from "lucide-react";
import { GithubIcon, XIcon } from "./icons";

const linkColumns = [
    { label: "Ana Sayfa", href: "/#home" },
    { label: "Araçlar", href: "/#tools" },
    { label: "Kategoriler", href: "/#categories" },
    { label: "Gizlilik", href: "/gizlilik" },
];

export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer-inner">
                <div className="footer-col footer-brand">
                    <Link href="/#home" className="navbar-logo" aria-label="aletkutusu.dev ana sayfa">
            <span className="navbar-logo-icon" aria-hidden="true">
              <Wrench size={18} strokeWidth={2.25} />
            </span>
                        <span className="navbar-logo-text">aletkutusu.dev</span>
                    </Link>
                    <p className="footer-desc">
                        Günlük işler için ücretsiz, hızlı ve sade çevrimiçi araçlar —
                        üyelik yok, karmaşa yok.
                    </p>
                </div>

                <div className="footer-col">
                    <h4 className="footer-heading">Bağlantılar</h4>
                    <ul className="footer-list">
                        {linkColumns.map((link) => (
                            <li key={link.label}>
                                <Link href={link.href} className="footer-link">
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="footer-col">
                    <h4 className="footer-heading">Sosyal</h4>
                    <ul className="footer-list">
                        <li>
                            <a
                            href="https://github.com/fatihdew/aletkutusu.dev.git"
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
                    <a href="mailto:iletisim@aletkutusu.dev" className="footer-link">
                        <Mail size={16} aria-hidden="true" />
                        <span>İletişim</span>
                    </a>
                </li>
            </ul>
        </div>
</div>

    <div className="footer-bottom">
        <p>© 2026 aletkutusu.dev</p>
        <p>Next.js ile ❤️ kullanılarak geliştirildi</p>
    </div>
</footer>
);
}
