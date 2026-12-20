import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import ToolGuide from "@/components/ToolGuide";
import { pageMetadata, toolJsonLd } from "@/utils/site";
import PdfDonusturucu from "./components/PdfDonusturucu";
import { rehber } from "./rehber";

export const metadata: Metadata = pageMetadata({
    title: "PDF Dönüştürücü – Word, PowerPoint, Excel'i PDF'e Çevir",
    description:
        "Word, PowerPoint, Excel ve görselleri ücretsiz PDF'e çevirin. Dönüştürme tarayıcınızda yapılır; dosyalarınız hiçbir sunucuya yüklenmez.",
    path: "/pdf-donusturucu",
    socialTitle: "Ücretsiz PDF Dönüştürücü",
    socialDescription:
        "DOCX, PPTX, XLSX ve görselleri tarayıcınızda PDF'e çevirin; dosyalarınız cihazınızdan çıkmaz.",
});

const jsonLd = toolJsonLd({
    name: "PDF Dönüştürücü",
    path: "/pdf-donusturucu",
    description:
        "Word, PowerPoint, Excel belgelerini ve görselleri tarayıcıda, dosyaları sunucuya yüklemeden PDF'e dönüştüren ücretsiz araç.",
    applicationCategory: "UtilitiesApplication",
    applicationSubCategory: "PDF dönüştürücü",
    featureList: [
        "DOCX, DOC, ODT, RTF ve TXT'yi PDF'e çevirme",
        "PPTX, PPT, PPSX ve ODP sunumlarını PDF'e çevirme",
        "XLSX, XLS, ODS ve CSV tablolarını PDF'e çevirme",
        "JPG, PNG, WEBP ve diğer görselleri tek PDF'te birleştirme",
        "Dosyalar sunucuya yüklenmeden tarayıcıda dönüştürme",
        "Toplu dönüştürme ve ZIP olarak indirme",
    ],
    faqs: rehber.faqs,
});

export default function PdfDonusturucuSayfasi() {
    return (
        <>
            <JsonLd data={jsonLd} />
            <Navbar />
            <main className="pdf-page">
                <div className="pdf-page-glow" aria-hidden="true" />
                <section className="pdf-shell">
                    <div className="pdf-heading">
                        <span className="badge badge-category">Dönüştürücü aracı</span>
                        <h1>PDF Dönüştürücü</h1>
                        <p>
                            Word, PowerPoint, Excel belgelerini ve görselleri PDF&apos;e çevirin.
                            Dönüştürme tarayıcınızda yapılır; dosyalarınız hiçbir yere yüklenmez.
                        </p>
                    </div>
                    <PdfDonusturucu />
                </section>
                <ToolGuide toolName="PDF Dönüştürücü" {...rehber} />
            </main>
            <Footer />
        </>
    );
}
