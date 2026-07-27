import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";

export interface Tool {
    name: string;
    description: string;
    category: string;
    icon: LucideIcon;
    comingSoon?: boolean;
}

export default function ToolCard({
                                     name,
                                     description,
                                     category,
                                     icon: Icon,
                                     comingSoon = true,
                                 }: Tool) {
    return (
        <article className="tool-card" tabIndex={0}>
            <div className="tool-card-top">
                <div className="tool-card-icon" aria-hidden="true">
                    <Icon size={20} strokeWidth={2} />
                </div>
                {comingSoon && <span className="badge badge-soon">Coming Soon</span>}
            </div>

            <h3 className="tool-card-title">{name}</h3>
            <p className="tool-card-desc">{description}</p>

            <div className="tool-card-bottom">
                <span className="badge badge-category">{category}</span>
                <span className="tool-card-arrow" aria-hidden="true">
          <ArrowUpRight size={18} />
        </span>
            </div>
        </article>
    );
}