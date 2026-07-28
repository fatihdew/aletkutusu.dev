import Link from "next/link";
import { ArrowLeft, Compass, QrCode } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
    return (
        <>
            <Navbar />
            <main className="not-found-page">
                <div className="not-found-glow" aria-hidden="true" />
                <section className="not-found-card">
                    <div className="not-found-icon" aria-hidden="true">
                        <Compass size={34} strokeWidth={1.8} />
                    </div>
                    <span className="not-found-code">404</span>
                    <h1>Aradığınız sayfa bulunamadı</h1>
                    <p>
                        Bu sayfa kaldırılmış, taşınmış veya adresi yanlış yazılmış
                        olabilir. Ana sayfaya dönerek araçlarımızı keşfedebilirsiniz.
                    </p>
                    <div className="not-found-actions">
                        <Link href="/" className="btn btn-primary">
                            <ArrowLeft size={18} aria-hidden="true" />
                            Ana sayfaya dön
                        </Link>
                        <Link href="/qr-kod-olusturucu" className="btn btn-secondary">
                            <QrCode size={18} aria-hidden="true" />
                            QR kod oluştur
                        </Link>
                    </div>
                    <Link href="/#tools" className="not-found-tools-link">
                        Tüm araçları görüntüle
                    </Link>
                </section>
            </main>
            <Footer />
        </>
    );
}
