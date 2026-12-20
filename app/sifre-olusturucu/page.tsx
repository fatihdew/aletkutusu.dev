import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import ToolGuide from "@/components/ToolGuide";
import { pageMetadata, toolJsonLd } from "@/utils/site";
import SifreOlusturucu from "./components/SifreOlusturucu";
import { rehber } from "./rehber";

export const metadata: Metadata = pageMetadata({
    title: "Güçlü Şifre Oluşturucu",
    description:
        "Büyük ve küçük harf, rakam ve sembollerle 4–128 karakterlik güçlü, rastgele şifreler oluşturun. Şifreler tarayıcınızda üretilir, hiçbir yere gönderilmez.",
    path: "/sifre-olusturucu",
    socialTitle: "Ücretsiz Şifre Oluşturucu",
    socialDescription:
        "Güçlü ve rastgele şifreler oluşturun, gücünü ve tahmini kırılma süresini görün.",
});

const jsonLd = toolJsonLd({
    name: "Şifre Oluşturucu",
    path: "/sifre-olusturucu",
    description:
        "Kriptografik olarak güvenli rastgelelikle güçlü şifreler oluşturan, şifre gücünü ve tahmini kırılma süresini gösteren ücretsiz araç.",
    applicationCategory: "SecurityApplication",
    applicationSubCategory: "Şifre oluşturucu",
    featureList: [
        "4–128 karakter uzunluk",
        "Büyük harf, küçük harf, rakam ve sembol seçimi",
        "Benzer karakterleri çıkarma",
        "Güç göstergesi, entropi ve tahmini kırılma süresi",
        "Web Crypto API ile tarayıcıda üretim",
    ],
    faqs: rehber.faqs,
});

export default function SifreOlusturucuSayfasi() {
    return (
        <>
            <JsonLd data={jsonLd} />
            <Navbar />
            <main className="pw-page">
                <div className="pw-page-glow" aria-hidden="true" />
                <section className="pw-shell">
                    <div className="pw-heading">
                        <span className="badge badge-category">Güvenlik aracı</span>
                        <h1>Şifre Oluşturucu</h1>
                        <p>
                            Güçlü ve rastgele şifreleri saniyeler içinde oluşturun. Şifreler
                            yalnızca tarayıcınızda üretilir.
                        </p>
                    </div>
                    <SifreOlusturucu />
                </section>
                <ToolGuide toolName="Şifre Oluşturucu" {...rehber} />
            </main>
            <Footer />
        </>
    );
}
