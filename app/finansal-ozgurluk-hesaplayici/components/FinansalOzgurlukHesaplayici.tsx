"use client";

import { useMemo, useState } from "react";
import { Info } from "lucide-react";
import HesaplayiciForm, {
    type HesaplayiciFormDegerleri,
} from "./HesaplayiciForm";
import SonucKartlari from "./SonucKartlari";
import BuyumeGrafigi from "./BuyumeGrafigi";
import DuyarlilikAnalizi from "./DuyarlilikAnalizi";
import FireKategorileri from "./FireKategorileri";
import {
    finansalOzgurlukHesapla,
    type HesaplayiciGirdileri,
} from "../lib/hesaplamalar";
import { paraFormatlayici } from "../lib/formatlayicilar";

export default function FinansalOzgurlukHesaplayici() {
    const [girdiler, setGirdiler] = useState<HesaplayiciFormDegerleri>({});
    const [hesaplananGirdiler, setHesaplananGirdiler] =
        useState<HesaplayiciGirdileri | null>(null);

    function formuHesaplamaGirdisineDonustur(): HesaplayiciGirdileri {
        return {
            guncelYas: girdiler.guncelYas ?? 0,
            hedefEmeklilikYasi: girdiler.hedefEmeklilikYasi,
            guncelBirikim: girdiler.guncelBirikim ?? 0,
            aylikGelir: girdiler.aylikGelir ?? 0,
            aylikZorunluGider: girdiler.aylikZorunluGider ?? 0,
            aylikEkTasarruf: girdiler.aylikEkTasarruf ?? 0,
            aylikYariZamanliGelir: girdiler.aylikYariZamanliGelir,
            yillikBeklenenGetiri: girdiler.yillikBeklenenGetiri ?? 0,
            yillikBeklenenEnflasyon: girdiler.yillikBeklenenEnflasyon ?? 0,
            cekimOrani: girdiler.cekimOrani ?? 4,
        };
    }

    const sonuc = useMemo(
        () =>
            hesaplananGirdiler
                ? finansalOzgurlukHesapla(hesaplananGirdiler)
                : null,
        [hesaplananGirdiler]
    );

    function girdiDegistir<K extends keyof HesaplayiciFormDegerleri>(
        alan: K,
        deger: HesaplayiciFormDegerleri[K]
    ) {
        setGirdiler((onceki) => {
            if (deger === undefined) {
                const sonraki = { ...onceki };
                delete sonraki[alan];
                return sonraki;
            }
            return { ...onceki, [alan]: deger };
        });
    }

    return (
        <div className="fire-calculator">
            <div className={`fire-layout ${sonuc ? "" : "is-form-only"}`}>
                <HesaplayiciForm
                    girdiler={girdiler}
                    onChange={girdiDegistir}
                    onSubmit={() =>
                        setHesaplananGirdiler(formuHesaplamaGirdisineDonustur())
                    }
                />
                {sonuc && (
                    <div className="fire-output-column">
                        <SonucKartlari sonuc={sonuc} />
                        <div className="fire-quick-summary">
                            <div>
                                <span>Aylık net tasarruf</span>
                                <strong>
                                    {paraFormatlayici.format(sonuc.aylikNetTasarruf)}
                                </strong>
                            </div>
                            <div>
                                <span>%4 kuralı hedefi</span>
                                <strong>
                                    {paraFormatlayici.format(sonuc.dortKuralHedefi)}
                                </strong>
                            </div>
                            <div>
                                <span>%3 muhafazakâr hedef</span>
                                <strong>
                                    {paraFormatlayici.format(sonuc.muhafazakarHedef)}
                                </strong>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {sonuc && (
                <>
                    <BuyumeGrafigi projeksiyon={sonuc.projeksiyon} />

                    <div className="fire-analysis-grid">
                        <DuyarlilikAnalizi sonuc={sonuc} />
                        <FireKategorileri kategoriler={sonuc.kategoriler} />
                    </div>

                    <aside className="fire-method-note">
                        <Info size={21} aria-hidden="true" />
                        <div>
                            <h2>Yöntem ve önemli varsayımlar</h2>
                            <p>
                                Klasik %4 kuralı, geçmiş ABD piyasalarında yaklaşık 30
                                yıllık emeklilik dönemi üzerine yapılan Trinity Study
                                analizleriyle yaygınlaşmıştır. Türkiye&apos;de yüksek ve
                                değişken enflasyon, kur riski ve yatırım getirilerindeki
                                belirsizlik nedeniyle %3 veya %3,5 gibi daha muhafazakâr
                                çekim oranlarını da karşılaştırmanız önemlidir.
                            </p>
                            <p>
                                Sonuçlar eğitim amaçlı tahmindir; yatırım tavsiyesi
                                değildir. Getiriler ve tüm tutarlar vergi, fon gideri ve
                                işlem maliyetleri öncesidir.
                            </p>
                        </div>
                    </aside>
                </>
            )}
        </div>
    );
}
