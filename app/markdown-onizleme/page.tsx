import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import ToolGuide from "@/components/ToolGuide";
import { pageMetadata, toolJsonLd } from "@/utils/site";
import MarkdownOnizleme from "./components/MarkdownOnizleme";
import { rehber } from "./rehber";

export const metadata: Metadata = pageMetadata({
    title: "Markdown Önizleme – Çevrimiçi Markdown Editörü",
    description:
        "Markdown yazın, biçimlendirilmiş çıktıyı anında önizleyin. Tablo, görev listesi ve kod bloğu desteği; HTML'ye çevirme ve .md indirme ücretsiz.",
    path: "/markdown-onizleme",
    socialTitle: "Ücretsiz Markdown Önizleme",
    socialDescription:
        "Markdown yazın, sonucu canlı görün; HTML olarak kopyalayın veya dosya olarak indirin.",
});

const jsonLd = toolJsonLd({
    name: "Markdown Önizleme",
    path: "/markdown-onizleme",
    description:
        "Markdown metnini yazarken biçimlendirilmiş hâlini canlı gösteren, HTML'ye çeviren ücretsiz çevrimiçi editör.",
    applicationCategory: "DeveloperApplication",
    applicationSubCategory: "Markdown editörü",
    featureList: [
        "Canlı Markdown önizleme",
        "GitHub uyumlu tablo, görev listesi ve üstü çizili yazı",
        "Biçimlendirme araç çubuğu ve klavye kısayolları",
        "HTML kopyalama ve .md / .html indirme",
        "Tarayıcıda otomatik taslak kaydı",
    ],
    faqs: rehber.faqs,
});

export default function MarkdownOnizlemeSayfasi() {
    return (
        <>
            <JsonLd data={jsonLd} />
            <Navbar />
            <main className="md-page">
                <div className="md-page-glow" aria-hidden="true" />
                <section className="md-shell">
                    <div className="md-heading">
                        <span className="badge badge-category">Geliştirici aracı</span>
                        <h1>Markdown Önizleme</h1>
                        <p>
                            Markdown yazın, biçimlendirilmiş hâlini anında görün; HTML olarak
                            kopyalayın veya dosya olarak indirin.
                        </p>
                    </div>
                    <MarkdownOnizleme />
                </section>
                <ToolGuide toolName="Markdown Önizleme" {...rehber} />
            </main>
            <Footer />
        </>
    );
}
