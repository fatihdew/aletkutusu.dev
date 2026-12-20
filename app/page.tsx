import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { contactEmail, siteDescription, siteName, siteUrl } from "@/utils/site";
import { tools } from "@/utils/tools";
import HomeContent from "./home-content";

export const metadata: Metadata = {
    alternates: {
        canonical: "/",
    },
};

const organizationId = `${siteUrl}/#organization`;

const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "Organization",
            "@id": organizationId,
            name: siteName,
            url: `${siteUrl}/`,
            logo: `${siteUrl}/icon.png`,
            email: contactEmail,
        },
        {
            "@type": "WebSite",
            "@id": `${siteUrl}/#website`,
            name: siteName,
            url: `${siteUrl}/`,
            description: siteDescription,
            inLanguage: "tr-TR",
            publisher: { "@id": organizationId },
        },
        {
            "@type": "ItemList",
            name: "Ücretsiz çevrimiçi araçlar",
            itemListElement: tools
                .filter((tool) => tool.href)
                .map((tool, index) => ({
                    "@type": "ListItem",
                    position: index + 1,
                    name: tool.name,
                    url: `${siteUrl}${tool.href}`,
                })),
        },
    ],
};

export default function Home() {
    return (
        <>
            <JsonLd data={jsonLd} />
            <HomeContent />
        </>
    );
}
