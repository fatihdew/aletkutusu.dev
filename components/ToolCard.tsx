import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

export interface Tool {
    name: string;
    description: string;
    category: string;
    icon: LucideIcon;
    href?: string;
    comingSoon?: boolean;
    /** Open with a full page load, for pages whose response headers matter (PDF converter). */
    fullPageLoad?: boolean;
}

export default function ToolCard({
                                     name,
                                     description,
                                     category,
                                     icon: Icon,
                                     href,
                                     comingSoon = true,
                                     fullPageLoad = false,
                                 }: Tool) {
    const content = (
        <>
            <div className="tool-card-top">
                <div className="tool-card-icon" aria-hidden="true">
                    <Icon size={20} strokeWidth={2} />
                </div>
                {comingSoon && <span className="badge badge-soon">Yakında</span>}
            </div>

            <h3 className="tool-card-title">{name}</h3>
            <p className="tool-card-desc">{description}</p>

            <div className="tool-card-bottom">
                <span className="badge badge-category">{category}</span>
                <span className="tool-card-arrow" aria-hidden="true">
          <ArrowUpRight size={18} />
                </span>
            </div>
        </>
    );

    if (href && fullPageLoad) {
        return (
            <a href={href} className="tool-card" aria-label={`${name} aracını aç`}>
                {content}
            </a>
        );
    }

    if (href) {
        return (
            <Link href={href} className="tool-card" aria-label={`${name} aracını aç`}>
                {content}
            </Link>
        );
    }

    return (
        <article className="tool-card" tabIndex={0}>
            {content}
        </article>
    );
}
