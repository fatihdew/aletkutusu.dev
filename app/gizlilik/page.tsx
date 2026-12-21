import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { pageMetadata } from "@/utils/site";

export const metadata: Metadata = pageMetadata({
    title: "Gizlilik Politikası",
    description:
        "aletkutusu.dev araçlarına girdiğiniz bilgiler tarayıcınızda işlenir ve sunucuya gönderilmez. Çerez, analitik veya izleme yoktur.",
    path: "/gizlilik",
    socialTitle: "aletkutusu.dev Gizlilik",
});

export default function PrivacyPage() {
    return (
        <>
            <Navbar />
            <main className="privacy-page">
                <div className="privacy-glow" aria-hidden="true" />
                <article className="privacy-shell">
                    <header className="privacy-heading">
                        <span className="badge badge-category">Gizlilik</span>
                        <h1>Verileriniz cihazınızda kalır</h1>
                        <p>
                            aletkutusu.dev&apos;i kullanırken bilgilerinize ne olduğunu kısa ve
                            açık şekilde anlatıyoruz.
                        </p>
                        <p className="privacy-updated">Son güncelleme: 21 Aralık 2026</p>
                    </header>

                    <div className="privacy-content">
                        <section>
                            <h2>Kısaca</h2>
                            <ul>
                                <li>Üyelik yok, hesap açmanız gerekmez.</li>
                                <li>
                                    Araçlara girdiğiniz bilgiler tarayıcınızda işlenir,
                                    sunucumuza gönderilmez.
                                </li>
                                <li>Çerez, analitik, reklam veya izleme aracı kullanılmaz.</li>
                            </ul>
                        </section>

                        <section>
                            <h2>Araçlara girdiğiniz bilgiler</h2>
                            <p>
                                Tüm hesaplamalar ve dosya işlemleri tarayıcınızda, kendi
                                cihazınızda yapılır:
                            </p>
                            <ul>
                                <li>
                                    <strong>QR Kod Oluşturucu:</strong> Girdiğiniz bağlantı,
                                    metin, kişi ve Wi-Fi bilgileri ile yüklediğiniz logo
                                    cihazınızda işlenir. QR kod da cihazınızda oluşturulur
                                    ve indirilir.
                                </li>
                                <li>
                                    <strong>Finansal Özgürlük Hesaplayıcısı:</strong> Yaş,
                                    gelir, gider ve birikim gibi değerler yalnızca
                                    tarayıcınızda hesaplanır.
                                </li>
                                <li>
                                    <strong>Instagram Grid Bölücü:</strong> Seçtiğiniz görsel
                                    hiçbir sunucuya yüklenmez. Kesme, önizleme ve ZIP
                                    oluşturma cihazınızda yapılır; parçalar doğrudan
                                    cihazınıza indirilir.
                                </li>
                                <li>
                                    <strong>Şifre Oluşturucu:</strong> Şifreler tarayıcınızın
                                    güvenli rastgele sayı üreteciyle cihazınızda oluşturulur;
                                    hiçbir sunucuya gönderilmez ve kaydedilmez.
                                </li>
                                <li>
                                    <strong>Vücut Kitle İndeksi Hesaplayıcı:</strong> Boy ve
                                    kilo bilgileriniz yalnızca tarayıcınızda hesaplanır;
                                    sunucuya gönderilmez ve saklanmaz.
                                </li>
                                <li>
                                    <strong>Günlük Kalori İhtiyacı Hesaplayıcı:</strong> Yaş,
                                    boy, kilo, yağ oranı ve aktivite bilgileriniz yalnızca
                                    tarayıcınızda hesaplanır; sunucuya gönderilmez ve
                                    saklanmaz.
                                </li>
                                <li>
                                    <strong>Birim Dönüştürücü:</strong> Girdiğiniz değerler
                                    tarayıcınızda dönüştürülür; hiçbir sunucuya gönderilmez.
                                </li>
                                <li>
                                    <strong>Markdown Önizleme:</strong> Yazdığınız metin
                                    tarayıcınızda işlenir ve önizlenir; hiçbir sunucuya
                                    gönderilmez. Kaldığınız yerden devam edebilmeniz için
                                    taslağınız yalnızca tarayıcınızda saklanır.
                                </li>
                                <li>
                                    <strong>PDF Dönüştürücü:</strong> Belgeleriniz ve
                                    görselleriniz tarayıcınızda PDF&apos;e dönüştürülür;
                                    hiçbir sunucuya yüklenmez. Ofis belgeleri için kullanılan
                                    dönüştürme motoru internetten indirilir (aşağıya bakın),
                                    ancak dosyalarınız bu indirme sırasında da gönderilmez.
                                </li>
                            </ul>
                            <p>
                                Markdown Önizleme taslağı dışında bu bilgiler hiçbir yerde
                                saklanmaz. Sayfayı kapattığınızda veya yenilediğinizde silinir.
                            </p>
                        </section>

                        <section>
                            <h2>Tarayıcınızda saklananlar</h2>
                            <p>
                                Tarayıcınızın yerel depolamasında (<code>localStorage</code>)
                                yalnızca iki şey tutulur: açık veya koyu tema tercihiniz ve
                                Markdown Önizleme&apos;de yazdığınız taslak metin. Bu bilgiler
                                cihazınızdan çıkmaz. Taslağı araçtaki &quot;Temizle&quot;
                                düğmesiyle, hepsini ise tarayıcı verilerinizi temizleyerek
                                istediğiniz zaman silebilirsiniz.
                            </p>
                            <p>
                                PDF Dönüştürücü ayrıca, sayfanın dönüştürme motoru için doğru
                                yüklendiğini anlamak amacıyla oturum depolamasına
                                (<code>sessionStorage</code>) teknik bir işaret yazar. Bu işaret
                                kişisel bilgi içermez ve sekmeyi kapattığınızda silinir.
                            </p>
                            <p>
                                Bir ofis belgesini ilk dönüştürdüğünüzde indirilen dönüştürme
                                motoru, her ziyarette yeniden indirilmesin diye tarayıcınızın
                                site verilerinde (<code>Cache Storage</code>) saklanır. Bunlar
                                yalnızca programın kendi dosyalarıdır; belgeleriniz veya kişisel
                                bilgileriniz saklanmaz. Tarayıcı verilerinizi temizleyerek
                                istediğiniz zaman silebilirsiniz.
                            </p>
                        </section>

                        <section>
                            <h2>Çerezler ve izleme</h2>
                            <p>
                                Site çerez kullanmaz. Analitik, reklam veya izleme hizmeti
                                yoktur. Yazı tipleri de sitenin kendi sunucusundan yüklenir;
                                üçüncü taraf bir yazı tipi hizmetine istek gönderilmez.
                            </p>
                        </section>

                        <section>
                            <h2>Üçüncü taraf kaynaklar</h2>
                            <p>
                                PDF Dönüştürücü&apos;de bir Word, PowerPoint veya Excel belgesi
                                dönüştürdüğünüzde, LibreOffice&apos;in tarayıcıda çalışan sürümü
                                olan dönüştürme motoru allotropia&apos;nın ZetaOffice içerik
                                dağıtım ağından (<code>cdn.zetaoffice.net</code>) indirilir;
                                sonraki kullanımlarda bu sunucuya yalnızca motorun güncel olup
                                olmadığı sorulur. Bu isteklerde belgeleriniz gönderilmez; yalnızca her web isteğinde
                                olduğu gibi IP adresiniz ve tarayıcı bilgileriniz bu sunucuya
                                ulaşır. Görsel dönüştürme ve sitenin diğer araçları üçüncü taraf
                                bir kaynak kullanmaz.
                            </p>
                        </section>

                        <section>
                            <h2>Sunucu kayıtları</h2>
                            <p>
                                Her web sitesinde olduğu gibi, siteyi barındıran sunucu
                                sayfaları size ulaştırırken IP adresi, tarayıcı türü ve
                                istenen sayfa gibi teknik erişim kayıtları tutabilir. Bu
                                kayıtlar araçlara girdiğiniz bilgileri içermez, çünkü bu
                                bilgiler sunucuya hiç gönderilmez.
                            </p>
                        </section>

                        <section>
                            <h2>Dış bağlantılar</h2>
                            <p>
                                GitHub ve X gibi bağlantılar sizi başka sitelere götürür. Bu
                                sitelerde kendi gizlilik politikaları geçerlidir.
                            </p>
                        </section>

                        <section>
                            <h2>Değişiklikler</h2>
                            <p>
                                Yeni araçlar eklendikçe bu sayfa güncellenebilir.
                                Değişiklikler, güncelleme tarihiyle birlikte bu sayfada
                                yayımlanır.
                            </p>
                        </section>

                        <section>
                            <h2>İletişim</h2>
                            <p>
                                Sorularınız için{" "}
                                <a href="mailto:iletisim@aletkutusu.dev">
                                    iletisim@aletkutusu.dev
                                </a>{" "}
                                adresine yazabilirsiniz. Araçlara dönmek için{" "}
                                <Link href="/#tools">tüm araçlara göz atın</Link>.
                            </p>
                        </section>
                    </div>
                </article>
            </main>
            <Footer />
        </>
    );
}
