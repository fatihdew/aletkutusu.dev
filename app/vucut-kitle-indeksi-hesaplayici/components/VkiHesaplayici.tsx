"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import {
    BOY_SINIRI,
    GOSTERGE,
    KATEGORILER,
    KILO_SINIRI,
    gecerliBoy,
    gecerliKilo,
    vkiHesapla,
} from "../lib/vki";

const ONDALIK = new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
});
const SAYI = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 });

const GOSTERGE_GENISLIGI = GOSTERGE.max - GOSTERGE.min;

function gostergeYuzdesi(deger: number) {
    return ((deger - GOSTERGE.min) / GOSTERGE_GENISLIGI) * 100;
}

const GOSTERGE_PARCALARI = KATEGORILER.map((kategori) => ({
    kod: kategori.kod,
    genislik:
        gostergeYuzdesi(Math.min(kategori.ust ?? GOSTERGE.max, GOSTERGE.max)) -
        gostergeYuzdesi(Math.max(kategori.alt, GOSTERGE.min)),
}));

const GOSTERGE_SINIRLARI = [18.5, 25, 30, 35, 40];

interface SayiAlaniProps {
    id: string;
    etiket: string;
    birim: string;
    deger: number | undefined;
    onChange: (deger: number | undefined) => void;
    min: number;
    max: number;
    step: number;
    ornek: string;
    hata?: string;
}

function SayiAlani({
    id,
    etiket,
    birim,
    deger,
    onChange,
    min,
    max,
    step,
    ornek,
    hata,
}: SayiAlaniProps) {
    return (
        <div className="bmi-field">
            <label htmlFor={id}>{etiket}</label>
            <span className={`bmi-input-wrap ${hata ? "has-error" : ""}`}>
                <input
                    id={id}
                    type="number"
                    inputMode="decimal"
                    min={min}
                    max={max}
                    step={step}
                    placeholder={ornek}
                    value={deger ?? ""}
                    aria-invalid={hata ? true : undefined}
                    aria-describedby={hata ? `${id}-hata` : undefined}
                    onChange={(event) =>
                        onChange(
                            event.target.value === "" ? undefined : event.target.valueAsNumber
                        )
                    }
                />
                <span aria-hidden="true">{birim}</span>
            </span>
            {hata && (
                <small id={`${id}-hata`} className="bmi-field-error">
                    {hata}
                </small>
            )}
        </div>
    );
}

export default function VkiHesaplayici() {
    const [boy, setBoy] = useState<number | undefined>();
    const [kilo, setKilo] = useState<number | undefined>();

    const sonuc = gecerliBoy(boy) && gecerliKilo(kilo) ? vkiHesapla(boy, kilo) : null;
    const boyHatasi =
        boy !== undefined && !gecerliBoy(boy)
            ? `Boy ${BOY_SINIRI.min}–${BOY_SINIRI.max} cm arasında olmalı.`
            : undefined;
    const kiloHatasi =
        kilo !== undefined && !gecerliKilo(kilo)
            ? `Kilo ${KILO_SINIRI.min}–${KILO_SINIRI.max} kg arasında olmalı.`
            : undefined;

    let farkMetni = "Normal aralıktasınız";
    if (sonuc && sonuc.normaleFark > 0) {
        farkMetni = `Üst sınırın ${ONDALIK.format(sonuc.normaleFark)} kg üzerinde`;
    } else if (sonuc && sonuc.normaleFark < 0) {
        farkMetni = `Alt sınırın ${ONDALIK.format(-sonuc.normaleFark)} kg altında`;
    }

    return (
        <div className="bmi-tool">
            <div className="bmi-workspace">
                <section className="bmi-card bmi-form" aria-labelledby="bmi-bilgiler">
                    <h2 id="bmi-bilgiler">Bilgileriniz</h2>
                    <div className="bmi-fields">
                        <SayiAlani
                            id="vki-boy"
                            etiket="Boy"
                            birim="cm"
                            deger={boy}
                            onChange={setBoy}
                            min={BOY_SINIRI.min}
                            max={BOY_SINIRI.max}
                            step={1}
                            ornek="170"
                            hata={boyHatasi}
                        />
                        <SayiAlani
                            id="vki-kilo"
                            etiket="Kilo"
                            birim="kg"
                            deger={kilo}
                            onChange={setKilo}
                            min={KILO_SINIRI.min}
                            max={KILO_SINIRI.max}
                            step={0.1}
                            ornek="70"
                            hata={kiloHatasi}
                        />
                    </div>
                    <p className="bmi-note">
                        <Info size={17} aria-hidden="true" />
                        <span>
                            Bu hesaplayıcı 18 yaş ve üzeri yetişkinler içindir. Çocuk,
                            ergen ve gebelerde VKİ farklı ölçütlerle değerlendirilir.
                        </span>
                    </p>
                    <p className="bmi-privacy">
                        Boy ve kilonuz tarayıcınızda hesaplanır; hiçbir sunucuya gönderilmez.
                    </p>
                </section>

                <section
                    className={`bmi-card bmi-result ${sonuc ? `bmi-cat-${sonuc.kategori.kod}` : "is-empty"}`}
                    aria-labelledby="bmi-sonuc"
                >
                    <span id="bmi-sonuc" className="bmi-result-label">
                        Vücut kitle indeksiniz
                    </span>
                    <div className="bmi-summary" role="status">
                        <strong className="bmi-value">
                            {sonuc ? ONDALIK.format(sonuc.vki) : "—"}
                        </strong>
                        <span className="bmi-badge">
                            {sonuc ? sonuc.kategori.ad : "Boy ve kilonuzu girin"}
                        </span>
                        <p>
                            {sonuc
                                ? sonuc.kategori.aciklama
                                : "Sonucunuz siz yazdıkça burada hesaplanır."}
                        </p>
                    </div>

                    <div className="bmi-gauge" aria-hidden="true">
                        <div className="bmi-gauge-bar">
                            {GOSTERGE_PARCALARI.map((parca) => (
                                <span
                                    key={parca.kod}
                                    className={`bmi-cat-${parca.kod}`}
                                    style={{ width: `${parca.genislik}%` }}
                                />
                            ))}
                        </div>
                        {sonuc && (
                            <span
                                className="bmi-gauge-marker"
                                style={{ left: `${sonuc.gostergeKonumu}%` }}
                            />
                        )}
                        <div className="bmi-gauge-ticks">
                            {GOSTERGE_SINIRLARI.map((sinir) => (
                                <span key={sinir} style={{ left: `${gostergeYuzdesi(sinir)}%` }}>
                                    {SAYI.format(sinir)}
                                </span>
                            ))}
                        </div>
                    </div>

                    <dl className="bmi-details">
                        <div>
                            <dt>Boyunuz için normal kilo</dt>
                            <dd>
                                {sonuc
                                    ? `${ONDALIK.format(sonuc.normalKilo.alt)} – ${ONDALIK.format(sonuc.normalKilo.ust)} kg`
                                    : "—"}
                            </dd>
                        </div>
                        <div>
                            <dt>Normal aralığa göre</dt>
                            <dd>{sonuc ? farkMetni : "—"}</dd>
                        </div>
                    </dl>

                    {sonuc && boy !== undefined && kilo !== undefined && (
                        <p className="bmi-formula">
                            {SAYI.format(kilo)} kg ÷ ({SAYI.format(boy / 100)} m)² ={" "}
                            {ONDALIK.format(sonuc.vki)}
                        </p>
                    )}
                </section>
            </div>

            <section className="bmi-card bmi-categories" aria-labelledby="bmi-siniflandirma">
                <h2 id="bmi-siniflandirma">VKİ sınıflandırması</h2>
                <table>
                    <thead>
                        <tr>
                            <th scope="col">VKİ değeri</th>
                            <th scope="col">Kategori</th>
                        </tr>
                    </thead>
                    <tbody>
                        {KATEGORILER.map((kategori) => {
                            const guncel = sonuc?.kategori.kod === kategori.kod;
                            return (
                                <tr
                                    key={kategori.kod}
                                    className={`bmi-cat-${kategori.kod} ${guncel ? "is-current" : ""}`}
                                    aria-current={guncel ? "true" : undefined}
                                >
                                    <td>{kategori.aralik}</td>
                                    <td>
                                        <span className="bmi-dot" aria-hidden="true" />
                                        {kategori.ad}
                                        {guncel && <span className="bmi-you">Siz</span>}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                <p className="bmi-source">
                    Sınıflandırma, Dünya Sağlık Örgütü&apos;nün (WHO) yetişkinler için
                    belirlediği aralıklara dayanır. VKİ bir tarama ölçüsüdür, tanı koymaz;
                    sağlığınızla ilgili kararlar için doktorunuza veya diyetisyeninize danışın.
                </p>
            </section>
        </div>
    );
}
