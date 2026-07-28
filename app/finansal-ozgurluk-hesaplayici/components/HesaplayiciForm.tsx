import { Info } from "lucide-react";
import type { HesaplayiciGirdileri } from "../lib/hesaplamalar";

export type HesaplayiciFormDegerleri = Partial<HesaplayiciGirdileri>;

interface HesaplayiciFormProps {
    girdiler: HesaplayiciFormDegerleri;
    onChange: <K extends keyof HesaplayiciFormDegerleri>(
        alan: K,
        deger: HesaplayiciFormDegerleri[K]
    ) => void;
    onSubmit: () => void;
}

interface SayiAlaniProps {
    id: string;
    etiket: string;
    deger: number | undefined;
    onChange: (deger: number | undefined) => void;
    min?: number;
    max?: number;
    step?: number;
    birim?: string;
    bilgi?: string;
    required?: boolean;
}

function SayiAlani({
    id,
    etiket,
    deger,
    onChange,
    min = 0,
    max,
    step = 1,
    birim,
    bilgi,
    required = true,
}: SayiAlaniProps) {
    return (
        <label className="fire-field" htmlFor={id}>
            <span className="fire-field-label">
                {etiket}
                {bilgi && (
                    <span className="fire-info" title={bilgi} tabIndex={0}>
                        <Info size={14} aria-hidden="true" />
                        <span className="sr-only">{bilgi}</span>
                    </span>
                )}
            </span>
            <span className="fire-input-wrap">
                <input
                    id={id}
                    type="number"
                    inputMode="decimal"
                    min={min}
                    max={max}
                    step={step}
                    required={required}
                    value={deger ?? ""}
                    onChange={(event) =>
                        onChange(
                            event.target.value === "" ? undefined : event.target.valueAsNumber
                        )
                    }
                />
                {birim && <span>{birim}</span>}
            </span>
        </label>
    );
}

export default function HesaplayiciForm({
    girdiler,
    onChange,
    onSubmit,
}: HesaplayiciFormProps) {
    return (
        <form
            className="fire-panel fire-form-panel"
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit();
            }}
        >
            <div className="fire-panel-heading">
                <div>
                    <span className="fire-step">01</span>
                    <h2>Finansal bilgilerin</h2>
                </div>
            </div>

            <div className="fire-form-section">
                <h3>Yaş ve hedef</h3>
                <div className="fire-form-grid">
                    <SayiAlani
                        id="guncel-yas"
                        etiket="Güncel yaş"
                        deger={girdiler.guncelYas}
                        onChange={(deger) => onChange("guncelYas", deger)}
                        min={18}
                        max={100}
                        birim="yaş"
                    />
                    <SayiAlani
                        id="hedef-yas"
                        etiket="Hedef emeklilik yaşı"
                        deger={girdiler.hedefEmeklilikYasi}
                        onChange={(deger) => onChange("hedefEmeklilikYasi", deger)}
                        min={girdiler.guncelYas ?? 18}
                        max={100}
                        birim="yaş"
                        required={false}
                        bilgi="Coast FIRE hesabında kullanılır. Boş bırakılırsa hesaplanan FIRE yaşı esas alınır."
                    />
                </div>
            </div>

            <div className="fire-form-section">
                <h3>Gelir, gider ve birikim</h3>
                <div className="fire-form-grid">
                    <SayiAlani
                        id="birikim"
                        etiket="Güncel birikim"
                        deger={girdiler.guncelBirikim}
                        onChange={(deger) => onChange("guncelBirikim", deger)}
                        step={1000}
                        birim="₺"
                    />
                    <SayiAlani
                        id="gelir"
                        etiket="Aylık net gelir"
                        deger={girdiler.aylikGelir}
                        onChange={(deger) => onChange("aylikGelir", deger)}
                        step={500}
                        birim="₺"
                    />
                    <SayiAlani
                        id="gider"
                        etiket="Aylık zorunlu gider"
                        deger={girdiler.aylikZorunluGider}
                        onChange={(deger) => onChange("aylikZorunluGider", deger)}
                        step={500}
                        birim="₺"
                    />
                    <SayiAlani
                        id="ek-tasarruf"
                        etiket="Aylık ek tasarruf"
                        deger={girdiler.aylikEkTasarruf}
                        onChange={(deger) => onChange("aylikEkTasarruf", deger)}
                        step={500}
                        birim="₺"
                        bilgi="Gelir eksi gider tutarına ek olarak düzenli yatırılan miktar."
                    />
                    <SayiAlani
                        id="yari-zamanli"
                        etiket="Yarı zamanlı gelir"
                        deger={girdiler.aylikYariZamanliGelir}
                        onChange={(deger) => onChange("aylikYariZamanliGelir", deger)}
                        step={500}
                        birim="₺"
                        required={false}
                        bilgi="Yalnızca Barista FIRE senaryosunda giderlerden düşülür."
                    />
                </div>
            </div>

            <div className="fire-form-section">
                <h3>Ekonomik varsayımlar</h3>
                <div className="fire-form-grid">
                    <SayiAlani
                        id="getiri"
                        etiket="Yıllık beklenen getiri"
                        deger={girdiler.yillikBeklenenGetiri}
                        onChange={(deger) => onChange("yillikBeklenenGetiri", deger)}
                        max={100}
                        step={0.5}
                        birim="%"
                        bilgi="Vergi ve masraflar öncesi nominal portföy getirisi."
                    />
                    <SayiAlani
                        id="enflasyon"
                        etiket="Yıllık beklenen enflasyon"
                        deger={girdiler.yillikBeklenenEnflasyon}
                        onChange={(deger) => onChange("yillikBeklenenEnflasyon", deger)}
                        max={100}
                        step={0.5}
                        birim="%"
                        bilgi="Reel getiriyi ve paranın satın alma gücünü hesaplamak için kullanılır."
                    />
                    <label className="fire-field" htmlFor="cekim-orani">
                        <span className="fire-field-label">
                            Güvenli çekim oranı
                            <span
                                className="fire-info"
                                title="Düşük oran daha yüksek hedef sermaye ve daha muhafazakâr plan anlamına gelir."
                                tabIndex={0}
                            >
                                <Info size={14} aria-hidden="true" />
                            </span>
                        </span>
                        <span className="fire-input-wrap">
                            <select
                                id="cekim-orani"
                                required
                                value={girdiler.cekimOrani ?? ""}
                                onChange={(event) =>
                                    onChange(
                                        "cekimOrani",
                                        Number(event.target.value) as HesaplayiciGirdileri["cekimOrani"]
                                    )
                                }
                            >
                                <option value="" disabled>
                                    Oran seçin
                                </option>
                                <option value={3}>%3 — Muhafazakâr</option>
                                <option value={3.5}>%3,5 — Dengeli</option>
                                <option value={4}>%4 — Klasik</option>
                                <option value={5}>%5 — Agresif</option>
                            </select>
                        </span>
                    </label>
                </div>
            </div>
            <button type="submit" className="btn btn-primary fire-submit">
                Hesapla
            </button>
        </form>
    );
}
