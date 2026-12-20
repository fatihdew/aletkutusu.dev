import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import ToolGuide from "@/components/ToolGuide";
import { pageMetadata, toolJsonLd } from "@/utils/site";
import InstagramGridBolucu from "./components/InstagramGridBolucu";
import { rehber } from "./rehber";

export const metadata: Metadata = pageMetadata({
    title: "Instagram Grid Bölücü – Fotoğraf Bölme",
    description:
        "Geniş görselinizi Instagram profilinizde tek parça görünen 3:4 postlara bölün, paylaşım sırasını görün ve ZIP olarak indirin. Görsel cihazınızdan çıkmaz.",
    path: "/instagram-grid-bolucu",
    socialTitle: "Ücretsiz Instagram Grid Bölücü",
    socialDescription:
        "Panoramik görselleri profil ızgarasına uygun parçalara bölün, paylaşım sırasını görün ve ZIP olarak indirin.",
});

const jsonLd = toolJsonLd({
    name: "Instagram Grid Bölücü",
    path: "/instagram-grid-bolucu",
    description:
        "Geniş görselleri Instagram profil ızgarasında tek parça görünen 3:4 postlara bölen ücretsiz araç.",
    applicationCategory: "MultimediaApplication",
    applicationSubCategory: "Görsel bölme aracı",
    featureList: [
        "2, 3, 6, 9 veya özel sayıda parçaya bölme",
        "3:4, 4:5, 1:1 ve serbest parça oranı",
        "Paylaşım sırası ve profil önizlemesi",
        "Parçaları tek tek veya ZIP olarak indirme",
    ],
    faqs: rehber.faqs,
});

export default function InstagramGridBolucuSayfasi() {
    return (
        <>
            <JsonLd data={jsonLd} />
            <Navbar />
            <main className="ig-page">
                <div className="ig-page-glow" aria-hidden="true" />
                <section className="ig-shell">
                    <div className="ig-heading">
                        <span className="badge badge-category">Görsel aracı</span>
                        <h1>Instagram Grid Bölücü</h1>
                        <p>
                            Geniş görselinizi, profilinizde tek parça görünecek postlara bölün.
                            Görsel cihazınızdan dışarı çıkmaz.
                        </p>
                    </div>
                    <InstagramGridBolucu />
                </section>
                <ToolGuide toolName="Instagram Grid Bölücü" {...rehber} />
            </main>
            <Footer />
        </>
    );
}
