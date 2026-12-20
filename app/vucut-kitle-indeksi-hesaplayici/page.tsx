import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import ToolGuide from "@/components/ToolGuide";
import { pageMetadata, toolJsonLd } from "@/utils/site";
import VkiHesaplayici from "./components/VkiHesaplayici";
import { rehber } from "./rehber";

export const metadata: Metadata = pageMetadata({
    title: "Vücut Kitle İndeksi (VKİ) Hesaplama",
    description:
        "Boy ve kilonuzu girerek vücut kitle indeksinizi (VKİ) hesaplayın. Sonucunuzun hangi kategoriye girdiğini ve boyunuza göre normal kilo aralığını görün.",
    path: "/vucut-kitle-indeksi-hesaplayici",
    socialTitle: "Ücretsiz VKİ Hesaplayıcı",
    socialDescription:
        "Vücut kitle indeksinizi hesaplayın, kategorinizi ve boyunuza göre normal kilo aralığını görün.",
});

const jsonLd = toolJsonLd({
    name: "Vücut Kitle İndeksi Hesaplayıcı",
    path: "/vucut-kitle-indeksi-hesaplayici",
    description:
        "Boy ve kiloya göre vücut kitle indeksini hesaplayan, Dünya Sağlık Örgütü sınıflandırmasına göre kategoriyi ve normal kilo aralığını gösteren ücretsiz araç.",
    applicationCategory: "HealthApplication",
    applicationSubCategory: "Vücut kitle indeksi hesaplayıcı",
    featureList: [
        "Boy ve kiloya göre anında VKİ hesaplama",
        "Dünya Sağlık Örgütü sınıflandırmasına göre kategori",
        "Boya göre normal kilo aralığı",
        "Renkli VKİ göstergesi ve sınıflandırma tablosu",
    ],
    faqs: rehber.faqs,
});

export default function VkiHesaplayiciSayfasi() {
    return (
        <>
            <JsonLd data={jsonLd} />
            <Navbar />
            <main className="bmi-page">
                <div className="bmi-page-glow" aria-hidden="true" />
                <section className="bmi-shell">
                    <div className="bmi-heading">
                        <span className="badge badge-category">Sağlık aracı</span>
                        <h1>Vücut Kitle İndeksi Hesaplayıcı</h1>
                        <p>
                            Boy ve kilonuzu girin; vücut kitle indeksinizi, kategorinizi ve
                            boyunuza göre normal kilo aralığını anında görün.
                        </p>
                    </div>
                    <VkiHesaplayici />
                </section>
                <ToolGuide toolName="Vücut Kitle İndeksi Hesaplayıcı" {...rehber} />
            </main>
            <Footer />
        </>
    );
}
