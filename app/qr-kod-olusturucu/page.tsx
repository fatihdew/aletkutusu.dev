import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import ToolGuide from "@/components/ToolGuide";
import { pageMetadata, toolJsonLd } from "@/utils/site";
import QrCodeGenerator from "./qr-code-generator";
import { rehber } from "./rehber";

export const metadata: Metadata = pageMetadata({
    title: "Ücretsiz QR Kod Oluşturucu",
    description:
        "Bağlantı, metin, kişi kartı ve Wi-Fi için ücretsiz QR kod oluşturun. Renk, desen ve logo ekleyin; PNG veya SVG olarak indirin.",
    path: "/qr-kod-olusturucu",
    socialDescription:
        "Bağlantı, metin, kişi ve Wi-Fi bilgileri için renkli, desenli ve logolu QR kodlar oluşturun.",
});

const jsonLd = toolJsonLd({
    name: "QR Kod Oluşturucu",
    path: "/qr-kod-olusturucu",
    description:
        "Bağlantı, metin, kişi kartı ve Wi-Fi bilgileri için renkli, desenli ve logolu QR kodlar oluşturan ücretsiz araç.",
    applicationCategory: "UtilitiesApplication",
    applicationSubCategory: "QR kod oluşturucu",
    featureList: [
        "Bağlantı, metin, kişi kartı (vCard) ve Wi-Fi QR kodu",
        "Renk, modül deseni ve köşe şekli seçimi",
        "QR kodun ortasına logo ekleme",
        "PNG veya SVG olarak indirme ve panoya kopyalama",
    ],
    faqs: rehber.faqs,
});

export default function QrCodeGeneratorPage() {
    return (
        <>
            <JsonLd data={jsonLd} />
            <Navbar />
            <main className="qr-page">
                <div className="qr-page-glow" aria-hidden="true" />
                <section className="qr-shell">
                    <div className="qr-heading">
                        <span className="badge badge-category">Ücretsiz araç</span>
                        <h1>QR Kod Oluşturucu</h1>
                        <p>
                            Paylaşmak istediğiniz içerik türünü seçin, bilgileri girin ve
                            QR kodunuzu anında indirin.
                        </p>
                    </div>
                    <QrCodeGenerator />
                </section>
                <ToolGuide toolName="QR Kod Oluşturucu" {...rehber} />
            </main>
            <Footer />
        </>
    );
}
