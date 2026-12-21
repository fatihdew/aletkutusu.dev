import type { MetadataRoute } from "next";
import { siteUrl } from "@/utils/site";

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        {
            url: `${siteUrl}/`,
            lastModified: new Date("2026-12-21"),
            changeFrequency: "weekly",
            priority: 1,
        },
        {
            url: `${siteUrl}/qr-kod-olusturucu`,
            lastModified: new Date("2026-12-19"),
            changeFrequency: "monthly",
            priority: 0.9,
        },
        {
            url: `${siteUrl}/finansal-ozgurluk-hesaplayici`,
            lastModified: new Date("2026-07-28"),
            changeFrequency: "monthly",
            priority: 0.9,
        },
        {
            url: `${siteUrl}/instagram-grid-bolucu`,
            lastModified: new Date("2026-12-19"),
            changeFrequency: "monthly",
            priority: 0.9,
        },
        {
            url: `${siteUrl}/sifre-olusturucu`,
            lastModified: new Date("2026-12-20"),
            changeFrequency: "monthly",
            priority: 0.9,
        },
        {
            url: `${siteUrl}/vucut-kitle-indeksi-hesaplayici`,
            lastModified: new Date("2026-12-20"),
            changeFrequency: "monthly",
            priority: 0.9,
        },
        {
            url: `${siteUrl}/gunluk-kalori-ihtiyaci-hesaplayici`,
            lastModified: new Date("2026-12-21"),
            changeFrequency: "monthly",
            priority: 0.9,
        },
        {
            url: `${siteUrl}/vucut-yag-orani-hesaplayici`,
            lastModified: new Date("2026-12-21"),
            changeFrequency: "monthly",
            priority: 0.9,
        },
        {
            url: `${siteUrl}/birim-donusturucu`,
            lastModified: new Date("2026-12-20"),
            changeFrequency: "monthly",
            priority: 0.9,
        },
        {
            url: `${siteUrl}/markdown-onizleme`,
            lastModified: new Date("2026-12-20"),
            changeFrequency: "monthly",
            priority: 0.9,
        },
        {
            url: `${siteUrl}/pdf-donusturucu`,
            lastModified: new Date("2026-12-20"),
            changeFrequency: "monthly",
            priority: 0.9,
        },
        {
            url: `${siteUrl}/gizlilik`,
            lastModified: new Date("2026-12-21"),
            changeFrequency: "yearly",
            priority: 0.3,
        },
    ];
}
