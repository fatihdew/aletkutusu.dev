import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import QrCodeGenerator from "./qr-code-generator";

export const metadata: Metadata = {
    title: "QR Kod Oluşturucu | aletkutusu.dev",
    description:
        "Bağlantı, metin, kişi ve Wi-Fi bilgileri için ücretsiz QR kod oluşturun.",
};

export default function QrCodeGeneratorPage() {
    return (
        <>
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
            </main>
            <Footer />
        </>
    );
}
