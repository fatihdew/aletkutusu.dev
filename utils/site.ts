import type { Metadata } from "next";
import type { FaqItem } from "@/components/ToolGuide";

export const siteUrl = "https://aletkutusu.dev";
export const siteName = "aletkutusu.dev";
export const siteTitle = "aletkutusu.dev — Ücretsiz Çevrimiçi Araçlar";
export const siteDescription =
    "QR kod ve şifre oluşturucu, finansal özgürlük hesaplayıcısı ve Instagram grid bölücü gibi ücretsiz çevrimiçi araçlar. Üyelik yok, verileriniz cihazınızda kalır.";
export const contactEmail = "iletisim@aletkutusu.dev";

type PageMetadataOptions = {
    title: string;
    description: string;
    path: string;
    socialTitle?: string;
    socialDescription?: string;
};

// Next.js merges metadata shallowly: a page that sets openGraph replaces the
// layout's openGraph completely, so every page has to repeat the shared fields.
export function pageMetadata({
    title,
    description,
    path,
    socialTitle = title,
    socialDescription = description,
}: PageMetadataOptions): Metadata {
    return {
        title,
        description,
        alternates: {
            canonical: path,
        },
        openGraph: {
            type: "website",
            locale: "tr_TR",
            siteName,
            url: path,
            title: socialTitle,
            description: socialDescription,
        },
        twitter: {
            card: "summary_large_image",
            title: socialTitle,
            description: socialDescription,
        },
    };
}

type ToolJsonLdOptions = {
    name: string;
    path: string;
    description: string;
    applicationCategory: string;
    applicationSubCategory: string;
    featureList: string[];
    faqs: FaqItem[];
};

export function toolJsonLd({
    name,
    path,
    description,
    applicationCategory,
    applicationSubCategory,
    featureList,
    faqs,
}: ToolJsonLdOptions) {
    const url = `${siteUrl}${path}`;

    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebApplication",
                name,
                url,
                description,
                applicationCategory,
                applicationSubCategory,
                operatingSystem: "Tüm platformlar",
                browserRequirements: "JavaScript destekleyen modern bir web tarayıcısı",
                inLanguage: "tr-TR",
                isAccessibleForFree: true,
                offers: {
                    "@type": "Offer",
                    price: "0",
                    priceCurrency: "TRY",
                },
                featureList,
                publisher: {
                    "@type": "Organization",
                    name: siteName,
                    url: siteUrl,
                },
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    {
                        "@type": "ListItem",
                        position: 1,
                        name: "Ana Sayfa",
                        item: `${siteUrl}/`,
                    },
                    {
                        "@type": "ListItem",
                        position: 2,
                        name,
                        item: url,
                    },
                ],
            },
            {
                "@type": "FAQPage",
                mainEntity: faqs.map((faq) => ({
                    "@type": "Question",
                    name: faq.question,
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: faq.answer,
                    },
                })),
            },
        ],
    };
}
