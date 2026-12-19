"use client";

import type { Dispatch, SetStateAction } from "react";
import { Download, Minus, Plus, RotateCcw } from "lucide-react";
import {
    ciktiBoyutuHesapla,
    EN_COK_BOLME,
    gecerli,
    olcekle,
    varsayilanYerlesim,
    yuzdeMetni,
    type CiktiBoyutu,
    type DosyaTuru,
    type Izgara,
    type IzgaraAyarlari,
    type Oran,
} from "../lib/geometri";
import type { Kaynak } from "../lib/gorsel";

const HAZIR_BOLMELER = [
    [2, 1],
    [3, 1],
    [3, 2],
    [3, 3],
] as const;

const ORAN_SECENEKLERI: { deger: Oran; etiket: string }[] = [
    { deger: "3:4", etiket: "3:4" },
    { deger: "4:5", etiket: "4:5" },
    { deger: "1:1", etiket: "1:1" },
    { deger: "serbest", etiket: "Serbest" },
];

const CIKTI_SECENEKLERI: { deger: CiktiBoyutu; etiket: string }[] = [
    { deger: "1080", etiket: "1080 px genişlik" },
    { deger: "orijinal", etiket: "Orijinal piksel" },
];

const TUR_SECENEKLERI: { deger: DosyaTuru; etiket: string }[] = [
    { deger: "jpg", etiket: "JPG" },
    { deger: "png", etiket: "PNG" },
];

function Sayac({
    etiket,
    deger,
    onDegistir,
}: {
    etiket: string;
    deger: number;
    onDegistir: (deger: number) => void;
}) {
    return (
        <div>
            <span className="ig-sub">{etiket}</span>
            <div className="ig-stepper">
                <button
                    type="button"
                    aria-label={`${etiket} azalt`}
                    disabled={deger <= 1}
                    onClick={() => onDegistir(deger - 1)}
                >
                    <Minus size={16} aria-hidden="true" />
                </button>
                <output aria-live="polite">{deger}</output>
                <button
                    type="button"
                    aria-label={`${etiket} artır`}
                    disabled={deger >= EN_COK_BOLME}
                    onClick={() => onDegistir(deger + 1)}
                >
                    <Plus size={16} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}

interface AyarlarPaneliProps {
    kaynak: Kaynak;
    ayarlar: IzgaraAyarlari;
    izgara: Izgara;
    setAyarlar: Dispatch<SetStateAction<IzgaraAyarlari>>;
    onIzgara: (sutun: number, satir: number) => void;
    cikti: CiktiBoyutu;
    setCikti: (cikti: CiktiBoyutu) => void;
    tur: DosyaTuru;
    setTur: (tur: DosyaTuru) => void;
    onZip: () => void;
    mesgul: boolean;
    durum: string;
}

export default function AyarlarPaneli({
    kaynak,
    ayarlar,
    izgara,
    setAyarlar,
    onIzgara,
    cikti,
    setCikti,
    tur,
    setTur,
    onZip,
    mesgul,
    durum,
}: AyarlarPaneliProps) {
    const uygun = gecerli(izgara);
    const boyut = ciktiBoyutuHesapla(izgara, ayarlar.oran, cikti);
    const olcekYuzdesi = Math.round(ayarlar.olcek * 100);

    return (
        <aside className="ig-panel ig-settings" aria-label="Ayarlar">
            <div className="ig-field">
                <span className="ig-label">Kaça bölünsün?</span>
                <div className="ig-chips">
                    {HAZIR_BOLMELER.map(([sutun, satir]) => (
                        <button
                            key={`${sutun}x${satir}`}
                            type="button"
                            aria-pressed={ayarlar.sutun === sutun && ayarlar.satir === satir}
                            aria-label={`${sutun * satir} parça (${sutun} sütun, ${satir} satır)`}
                            onClick={() => onIzgara(sutun, satir)}
                        >
                            {sutun * satir}
                        </button>
                    ))}
                </div>
            </div>

            <div className="ig-field">
                <span className="ig-label">Izgara</span>
                <div className="ig-steppers">
                    <Sayac
                        etiket="Sütun"
                        deger={ayarlar.sutun}
                        onDegistir={(sutun) => onIzgara(sutun, ayarlar.satir)}
                    />
                    <Sayac
                        etiket="Satır"
                        deger={ayarlar.satir}
                        onDegistir={(satir) => onIzgara(ayarlar.sutun, satir)}
                    />
                </div>
            </div>

            <div className="ig-field">
                <span className="ig-label">Parça oranı</span>
                <div className="ig-chips">
                    {ORAN_SECENEKLERI.map(({ deger, etiket }) => (
                        <button
                            key={deger}
                            type="button"
                            aria-pressed={ayarlar.oran === deger}
                            onClick={() => setAyarlar((a) => ({ ...a, oran: deger }))}
                        >
                            {etiket}
                        </button>
                    ))}
                </div>
            </div>

            <div className="ig-field">
                <div className="ig-row">
                    <label className="ig-label" htmlFor="ig-olcek">
                        Izgara boyutu
                    </label>
                    <span className="ig-value">%{olcekYuzdesi}</span>
                </div>
                <input
                    id="ig-olcek"
                    className="ig-range"
                    type="range"
                    min={10}
                    max={100}
                    step={1}
                    value={olcekYuzdesi}
                    onChange={(olay) =>
                        setAyarlar((a) => olcekle(kaynak, a, Number(olay.target.value) / 100))
                    }
                />
                <div className="ig-row">
                    <span className="ig-sub">Köşelerden çekerek de ayarlanır.</span>
                    <button
                        type="button"
                        className="btn btn-ghost ig-small-btn"
                        onClick={() => setAyarlar((a) => ({ ...a, ...varsayilanYerlesim() }))}
                    >
                        <RotateCcw size={14} aria-hidden="true" />
                        Sıfırla
                    </button>
                </div>
            </div>

            <div className="ig-field">
                <span className="ig-label">Çıktı boyutu</span>
                <div className="ig-chips is-two">
                    {CIKTI_SECENEKLERI.map(({ deger, etiket }) => (
                        <button
                            key={deger}
                            type="button"
                            aria-pressed={cikti === deger}
                            onClick={() => setCikti(deger)}
                        >
                            {etiket}
                        </button>
                    ))}
                </div>
            </div>

            <div className="ig-field">
                <span className="ig-label">Dosya türü</span>
                <div className="ig-chips is-two">
                    {TUR_SECENEKLERI.map(({ deger, etiket }) => (
                        <button
                            key={deger}
                            type="button"
                            aria-pressed={tur === deger}
                            onClick={() => setTur(deger)}
                        >
                            {etiket}
                        </button>
                    ))}
                </div>
            </div>

            <div className="ig-size">
                <span>Her parça</span>
                <strong>{uygun ? `${boyut.w} × ${boyut.h} px` : "—"}</strong>
                {uygun && (
                    <>
                        <span>
                            {izgara.toplam} parça, görselin {yuzdeMetni(izgara.kullanim)} kullanılıyor
                        </span>
                        <span>
                            Görselden alınan: {izgara.pw} × {izgara.ph} px (ölçek ×
                            {(boyut.w / izgara.pw).toFixed(2).replace(".", ",")})
                        </span>
                    </>
                )}
            </div>

            <button
                type="button"
                className="btn btn-primary ig-zip"
                disabled={!uygun || mesgul}
                onClick={onZip}
            >
                <Download size={18} aria-hidden="true" />
                Tümünü ZIP indir
            </button>
            <p className="ig-status" role="status">
                {uygun ? durum : "Görsel bu ızgara için çok küçük. Sütun veya satırı azaltın."}
            </p>
        </aside>
    );
}
