"use client";

import { useEffect, useState } from "react";
import { Play, Square } from "lucide-react";
import {
    uyarilariHesapla,
    type CiktiBoyutu,
    type Izgara,
    type IzgaraAyarlari,
} from "../lib/geometri";
import type { Kaynak } from "../lib/gorsel";
import ParcaTuvali from "./ParcaTuvali";

/** Profil önizlemesinde en az bu kadar kare dolu görünsün. */
const PROFIL_KARE_SAYISI = 12;

interface ProfilOnizlemeProps {
    kaynak: Kaynak;
    ayarlar: IzgaraAyarlari;
    izgara: Izgara;
    cikti: CiktiBoyutu;
}

export default function ProfilOnizleme({ kaynak, ayarlar, izgara, cikti }: ProfilOnizlemeProps) {
    // Oynatma yalnızca başladığı ızgara için geçerlidir; ayar değişince kendiliğinden durur.
    const [oynatma, setOynatma] = useState<{ izgara: Izgara; sayi: number } | null>(null);
    const oynuyor = oynatma !== null && oynatma.izgara === izgara;
    const gosterilen = oynuyor ? oynatma.sayi : izgara.toplam;
    const aralik = Math.max(350, Math.min(900, 5000 / izgara.toplam));

    useEffect(() => {
        if (!oynuyor) return;
        const zamanlayici = window.setInterval(() => {
            setOynatma((onceki) => {
                if (!onceki) return null;
                const sayi = onceki.sayi + 1;
                return sayi >= onceki.izgara.toplam ? null : { ...onceki, sayi };
            });
        }, aralik);
        return () => window.clearInterval(zamanlayici);
    }, [oynuyor, aralik]);

    // Sol üst en yeni posttur: yalnızca paylaşılmış parçalar, profildeki sırasıyla.
    const paylasilan = izgara.parcalar.filter((parca) => parca.sira <= gosterilen);
    const eskiPostlar = Math.max(3, PROFIL_KARE_SAYISI - paylasilan.length);
    const uyarilar = uyarilariHesapla(ayarlar, izgara, cikti);

    return (
        <section className="ig-panel ig-profile-card" aria-labelledby="ig-profil-baslik">
            <div className="ig-row">
                <h2 id="ig-profil-baslik">Profilde görünüm</h2>
                <button
                    type="button"
                    className="btn btn-ghost ig-small-btn"
                    onClick={() => setOynatma(oynuyor ? null : { izgara, sayi: 0 })}
                >
                    {oynuyor ? (
                        <Square size={14} aria-hidden="true" />
                    ) : (
                        <Play size={14} aria-hidden="true" />
                    )}
                    {oynuyor ? "Durdur" : "Sırayı oynat"}
                </button>
            </div>

            <div className="ig-phone">
                <div className="ig-phone-head" aria-hidden="true">
                    <div className="ig-avatar" />
                    <div className="ig-bars">
                        <i />
                        <i />
                    </div>
                </div>
                <div
                    className="ig-phone-grid"
                    role="img"
                    aria-label={`Profil ızgarası önizlemesi: ${paylasilan.length} yeni parça ve eski postlar`}
                >
                    {paylasilan.map((parca) => (
                        <ParcaTuvali
                            key={`${parca.satir}-${parca.sutun}`}
                            kaynak={kaynak}
                            izgara={izgara}
                            parca={parca}
                            genislik={150}
                            yukseklik={200}
                            profilKirpmasi
                        />
                    ))}
                    {Array.from({ length: eskiPostlar }, (_, i) => (
                        <div key={`eski-${i}`} className="ig-old-post" />
                    ))}
                </div>
            </div>

            <div className="ig-messages" aria-live="polite">
                {uyarilar.map((uyari) => (
                    <p key={uyari.metin} className={`ig-msg is-${uyari.tur}`}>
                        {uyari.metin}
                    </p>
                ))}
            </div>
        </section>
    );
}
