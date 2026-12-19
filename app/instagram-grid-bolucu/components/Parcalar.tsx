"use client";

import { Download } from "lucide-react";
import type { Izgara, Parca } from "../lib/geometri";
import type { Kaynak } from "../lib/gorsel";
import ParcaTuvali from "./ParcaTuvali";

const KUCUK_RESIM_GENISLIGI = 260;

interface ParcalarProps {
    kaynak: Kaynak;
    izgara: Izgara;
    mesgul: boolean;
    onIndir: (parca: Parca) => void;
}

export default function Parcalar({ kaynak, izgara, mesgul, onIndir }: ParcalarProps) {
    const yukseklik = Math.max(1, Math.round((KUCUK_RESIM_GENISLIGI * izgara.ph) / izgara.pw));

    return (
        <section className="ig-panel ig-pieces-card" aria-labelledby="ig-parcalar-baslik">
            <h2 id="ig-parcalar-baslik">Parçalar</h2>
            <p className="ig-order">
                {izgara.toplam > 1
                    ? "Ekranda profildeki yerleriyle duruyorlar. Paylaşıma sağ alttaki 1 numaradan başlayın."
                    : "Tek parça."}
            </p>
            <div
                className="ig-pieces"
                style={{
                    gridTemplateColumns: `repeat(${izgara.sutun}, minmax(72px, ${izgara.sutun <= 3 ? 190 : 150}px))`,
                }}
            >
                {izgara.parcalar.map((parca) => (
                    <div className="ig-piece" key={`${parca.satir}-${parca.sutun}`}>
                        <ParcaTuvali
                            kaynak={kaynak}
                            izgara={izgara}
                            parca={parca}
                            genislik={KUCUK_RESIM_GENISLIGI}
                            yukseklik={yukseklik}
                        />
                        <div className="ig-piece-no">{parca.sira}. paylaşım</div>
                        <button
                            type="button"
                            className="btn btn-ghost"
                            disabled={mesgul}
                            aria-label={`${parca.sira} numaralı parçayı indir`}
                            onClick={() => onIndir(parca)}
                        >
                            <Download size={15} aria-hidden="true" />
                            İndir
                        </button>
                    </div>
                ))}
            </div>
            <ul className="ig-tips">
                <li>
                    Instagram en yeni postu sol üste koyar. Bu yüzden{" "}
                    <strong>1 numaralı parçayı ilk</strong> paylaşın; dosya adları da bu sırayla
                    numaralıdır.
                </li>
                <li>
                    Paylaşırken kırpma ekranında görselin tamamının (3:4) göründüğünü kontrol edin.
                </li>
                <li>Profilinizde sabitlenmiş post varsa en üstte kalır ve mozaiği kaydırır.</li>
                <li>
                    Sonraki paylaşımlarınızı 3&apos;ün katları hâlinde yaparsanız satırlar bozulmaz.
                </li>
            </ul>
        </section>
    );
}
