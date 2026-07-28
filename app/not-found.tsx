import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
    return (
        <>
            <Navbar />
            <main className="not-found-page">
                <div className="not-found-glow" aria-hidden="true" />
                <section className="not-found-content">
                    <h1>
                        <span>404</span>
                        Bulunamadı!
                    </h1>
                    <p>
                        Bu link kaldırılmış, değiştirilmiş veya hiç var olmamış olabilir.
                    </p>
                </section>
            </main>
            <Footer />
        </>
    );
}
