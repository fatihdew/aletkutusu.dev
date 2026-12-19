"use client";

import { useEffect, useEffectEvent, useMemo, useState, useSyncExternalStore } from "react";
import { ShieldCheck } from "lucide-react";
import {
    ciktiBoyutuHesapla,
    gecerli,
    izgaraHesapla,
    varsayilanYerlesim,
    type CiktiBoyutu,
    type DosyaTuru,
    type IzgaraAyarlari,
    type Parca,
} from "../lib/geometri";
import { kaynakOlustur, ornekKaynakOlustur, type Kaynak } from "../lib/gorsel";
import {
    dosyayiIndir,
    parcaDosyaAdi,
    parcaDosyasiOlustur,
    zipDosyaAdi,
    zipOlustur,
} from "../lib/disaAktarma";
import AyarlarPaneli from "./AyarlarPaneli";
import BolmeSorusu from "./BolmeSorusu";
import KesimOnizleme from "./KesimOnizleme";
import Parcalar from "./Parcalar";
import ProfilOnizleme from "./ProfilOnizleme";

// Örnek görsel canvas ile çizildiği için yalnızca tarayıcıda, bir kez oluşturulur.
let ornekOnbellek: Kaynak | null = null;
const ornekKaynak = () => (ornekOnbellek ??= ornekKaynakOlustur());
const sunucudaYok = () => null;
const degismez = () => () => {};

const ilkAyarlar = (): IzgaraAyarlari => ({ sutun: 3, satir: 1, ...varsayilanYerlesim() });

export default function InstagramGridBolucu() {
    const ornek = useSyncExternalStore(degismez, ornekKaynak, sunucudaYok);
    const [yuklenen, setYuklenen] = useState<Kaynak | null>(null);
    const kaynak = yuklenen ?? ornek;

    const [ayarlar, setAyarlar] = useState<IzgaraAyarlari>(ilkAyarlar);
    const [cikti, setCikti] = useState<CiktiBoyutu>("1080");
    const [tur, setTur] = useState<DosyaTuru>("jpg");
    const [durum, setDurum] = useState("");
    const [mesgul, setMesgul] = useState(false);
    const [surukleniyor, setSurukleniyor] = useState(false);
    const [soruAcik, setSoruAcik] = useState(false);

    const izgara = useMemo(
        () => (kaynak ? izgaraHesapla(kaynak, ayarlar) : null),
        [kaynak, ayarlar]
    );

    function dosyaYukle(dosya: File | undefined) {
        if (!dosya || mesgul) return;
        if (!dosya.type.startsWith("image/")) {
            setDurum("Bu dosya görsel değil. JPG, PNG veya WebP seçin.");
            return;
        }
        const adres = URL.createObjectURL(dosya);
        const gorsel = new Image();
        gorsel.onload = () => {
            URL.revokeObjectURL(adres);
            const ad = dosya.name.replace(/\.[^.]+$/, "") || "gorsel";
            setYuklenen(
                kaynakOlustur(gorsel, gorsel.naturalWidth, gorsel.naturalHeight, ad, false)
            );
            setAyarlar(ilkAyarlar());
            setDurum("");
            setSoruAcik(true);
        };
        gorsel.onerror = () => {
            URL.revokeObjectURL(adres);
            setDurum("Görsel açılamadı. HEIC gibi biçimleri önce JPG veya PNG olarak kaydedin.");
        };
        gorsel.src = adres;
    }

    // Görsel sayfanın herhangi bir yerine bırakılabilir veya yapıştırılabilir.
    const disaridanDosya = useEffectEvent((dosya: File | undefined) => dosyaYukle(dosya));
    useEffect(() => {
        const dosyaVar = (olay: DragEvent) => olay.dataTransfer?.types.includes("Files") ?? false;
        const uzerinde = (olay: DragEvent) => {
            if (!dosyaVar(olay)) return;
            olay.preventDefault();
            setSurukleniyor(true);
        };
        const ayrildi = (olay: DragEvent) => {
            if (!olay.relatedTarget) setSurukleniyor(false);
        };
        const birakildi = (olay: DragEvent) => {
            if (!dosyaVar(olay)) return;
            olay.preventDefault();
            setSurukleniyor(false);
            disaridanDosya(olay.dataTransfer?.files[0]);
        };
        const yapistirildi = (olay: ClipboardEvent) => {
            const dosya = Array.from(olay.clipboardData?.files ?? []).find((f) =>
                f.type.startsWith("image/")
            );
            if (dosya) disaridanDosya(dosya);
        };
        document.addEventListener("dragover", uzerinde);
        document.addEventListener("dragleave", ayrildi);
        document.addEventListener("drop", birakildi);
        document.addEventListener("paste", yapistirildi);
        return () => {
            document.removeEventListener("dragover", uzerinde);
            document.removeEventListener("dragleave", ayrildi);
            document.removeEventListener("drop", birakildi);
            document.removeEventListener("paste", yapistirildi);
        };
    }, []);

    if (!kaynak || !izgara) {
        return <div className="ig-loading" aria-hidden="true" />;
    }

    function izgarayiDegistir(sutun: number, satir: number) {
        setAyarlar((a) => ({ ...a, sutun, satir }));
        setDurum("");
    }

    async function disaAktar(is: () => Promise<void>) {
        if (mesgul) return;
        setMesgul(true);
        setDurum("Hazırlanıyor…");
        try {
            await is();
            setDurum("İndirme hazır.");
        } catch {
            setDurum("Dosya oluşturulamadı. Daha küçük bir görsel veya JPG deneyin.");
        } finally {
            setMesgul(false);
        }
    }

    const boyut = ciktiBoyutuHesapla(izgara, ayarlar.oran, cikti);

    function parcayiIndir(parca: Parca) {
        if (!kaynak || !izgara) return;
        disaAktar(async () => {
            const blob = await parcaDosyasiOlustur(kaynak, izgara, parca, boyut, tur);
            dosyayiIndir(blob, parcaDosyaAdi(kaynak.ad, parca, tur));
        });
    }

    function zipIndir() {
        if (!kaynak || !izgara) return;
        disaAktar(async () => {
            const dosyalar: { ad: string; icerik: Blob }[] = [];
            const sirali = [...izgara.parcalar].sort((a, b) => a.sira - b.sira);
            for (const parca of sirali) {
                dosyalar.push({
                    ad: parcaDosyaAdi(kaynak.ad, parca, tur),
                    icerik: await parcaDosyasiOlustur(kaynak, izgara, parca, boyut, tur),
                });
            }
            dosyayiIndir(await zipOlustur(dosyalar), zipDosyaAdi(kaynak.ad, ayarlar));
        });
    }

    const uygun = gecerli(izgara);

    return (
        <div className="ig-tool">
            <div className="ig-layout">
                <KesimOnizleme
                    kaynak={kaynak}
                    ayarlar={ayarlar}
                    izgara={izgara}
                    setAyarlar={setAyarlar}
                    surukleniyor={surukleniyor}
                    onDosya={dosyaYukle}
                />
                <AyarlarPaneli
                    kaynak={kaynak}
                    ayarlar={ayarlar}
                    izgara={izgara}
                    setAyarlar={setAyarlar}
                    onIzgara={izgarayiDegistir}
                    cikti={cikti}
                    setCikti={setCikti}
                    tur={tur}
                    setTur={setTur}
                    onZip={zipIndir}
                    mesgul={mesgul}
                    durum={durum}
                />
            </div>

            {uygun && (
                <div className="ig-bottom">
                    <Parcalar
                        kaynak={kaynak}
                        izgara={izgara}
                        mesgul={mesgul}
                        onIndir={parcayiIndir}
                    />
                    <ProfilOnizleme
                        kaynak={kaynak}
                        ayarlar={ayarlar}
                        izgara={izgara}
                        cikti={cikti}
                    />
                </div>
            )}

            <p className="ig-privacy">
                <ShieldCheck size={16} aria-hidden="true" />
                Görseliniz hiçbir sunucuya yüklenmez; kesme ve dışa aktarma tamamen
                tarayıcınızda yapılır.
            </p>

            {soruAcik && (
                <BolmeSorusu
                    kaynak={kaynak}
                    onSec={(sutun, satir) => {
                        setSoruAcik(false);
                        izgarayiDegistir(sutun, satir);
                    }}
                    onKapat={() => setSoruAcik(false)}
                />
            )}
        </div>
    );
}
