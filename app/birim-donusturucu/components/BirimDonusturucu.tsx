"use client";

import { useState } from "react";
import {
    ArrowLeftRight,
    Check,
    CircleGauge,
    Clock,
    Copy,
    FlaskConical,
    Gauge,
    HardDrive,
    Info,
    LandPlot,
    Ruler,
    Thermometer,
    Weight,
    Zap,
    type LucideIcon,
} from "lucide-react";
import {
    KATEGORILER,
    birimBul,
    birimEtiketi,
    sembolAdla,
    donustur,
    kategoriBul,
    mutlakSifirinAltinda,
    sayiyiCoz,
    sayiyiYaz,
    type KategoriKodu,
} from "../lib/birimler";

const IKONLAR: Record<KategoriKodu, LucideIcon> = {
    uzunluk: Ruler,
    agirlik: Weight,
    sicaklik: Thermometer,
    alan: LandPlot,
    hacim: FlaskConical,
    hiz: Gauge,
    zaman: Clock,
    veri: HardDrive,
    basinc: CircleGauge,
    enerji: Zap,
};

export default function BirimDonusturucu() {
    const [kategoriKodu, setKategoriKodu] = useState<KategoriKodu>("uzunluk");
    const [kaynakKodu, setKaynakKodu] = useState(KATEGORILER[0].varsayilan[0]);
    const [hedefKodu, setHedefKodu] = useState(KATEGORILER[0].varsayilan[1]);
    const [metin, setMetin] = useState("1");
    const [kopyalandi, setKopyalandi] = useState(false);

    const kategori = kategoriBul(kategoriKodu);
    const kaynak = birimBul(kategori, kaynakKodu);
    const hedef = birimBul(kategori, hedefKodu);
    const deger = sayiyiCoz(metin);

    let hata = "";
    if (metin.trim() !== "" && deger === null) {
        hata = "Geçerli bir sayı girin, örneğin 12,5.";
    } else if (deger !== null && mutlakSifirinAltinda(deger, kaynak)) {
        hata = "Bu sıcaklık mutlak sıfırın (−273,15\u00A0°C) altında; fiziksel olarak mümkün değil.";
    }
    const gecerliDeger = deger !== null && !hata ? deger : null;
    const sonuc = gecerliDeger !== null ? sayiyiYaz(donustur(gecerliDeger, kaynak, hedef)) : "—";

    function kategoriSec(kod: KategoriKodu) {
        const yeni = kategoriBul(kod);
        setKategoriKodu(kod);
        setKaynakKodu(yeni.varsayilan[0]);
        setHedefKodu(yeni.varsayilan[1]);
        setKopyalandi(false);
    }

    function yerDegistir() {
        setKaynakKodu(hedef.kod);
        setHedefKodu(kaynak.kod);
        setKopyalandi(false);
    }

    async function kopyala() {
        if (gecerliDeger === null) return;
        try {
            await navigator.clipboard.writeText(sonuc);
            setKopyalandi(true);
            window.setTimeout(() => setKopyalandi(false), 1800);
        } catch {
            setKopyalandi(false);
        }
    }

    return (
        <div className="uc-tool">
            <div className="uc-categories" role="group" aria-label="Birim türü">
                {KATEGORILER.map((k) => {
                    const Ikon = IKONLAR[k.kod];
                    const secili = k.kod === kategori.kod;
                    return (
                        <button
                            key={k.kod}
                            type="button"
                            className={secili ? "is-active" : ""}
                            aria-pressed={secili}
                            onClick={() => kategoriSec(k.kod)}
                        >
                            <Ikon size={18} aria-hidden="true" />
                            {k.ad}
                        </button>
                    );
                })}
            </div>

            <section className="uc-card" aria-label={`${kategori.ad} dönüştürücü`}>
                <div className="uc-row">
                    <div className="uc-side">
                        <label htmlFor="uc-deger" className="uc-label">
                            Değer
                        </label>
                        <div className={`uc-box ${hata ? "has-error" : ""}`}>
                            <input
                                id="uc-deger"
                                type="text"
                                inputMode="decimal"
                                autoComplete="off"
                                value={metin}
                                onChange={(event) => {
                                    setMetin(event.target.value);
                                    setKopyalandi(false);
                                }}
                                placeholder="0"
                                aria-invalid={hata ? true : undefined}
                                aria-describedby={hata ? "uc-hata" : undefined}
                            />
                            <select
                                value={kaynak.kod}
                                onChange={(event) => setKaynakKodu(event.target.value)}
                                aria-label="Dönüştürülecek birim"
                            >
                                {kategori.birimler.map((b) => (
                                    <option key={b.kod} value={b.kod}>
                                        {birimEtiketi(b)}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="uc-swap"
                        onClick={yerDegistir}
                        aria-label="Birimlerin yerini değiştir"
                        title="Birimlerin yerini değiştir"
                    >
                        <ArrowLeftRight size={20} aria-hidden="true" />
                    </button>

                    <div className="uc-side">
                        <span id="uc-sonuc-etiket" className="uc-label">
                            Sonuç
                        </span>
                        <div className="uc-box is-result">
                            <output aria-labelledby="uc-sonuc-etiket" aria-live="polite">
                                {sonuc}
                            </output>
                            <select
                                value={hedef.kod}
                                onChange={(event) => setHedefKodu(event.target.value)}
                                aria-label="Hedef birim"
                            >
                                {kategori.birimler.map((b) => (
                                    <option key={b.kod} value={b.kod}>
                                        {birimEtiketi(b)}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {hata && (
                    <p id="uc-hata" className="uc-error" role="alert">
                        {hata}
                    </p>
                )}

                <div className="uc-summary">
                    <p className="uc-equation">
                        {gecerliDeger !== null
                            ? `${sayiyiYaz(gecerliDeger)} ${kaynak.sembol} = ${sonuc} ${hedef.sembol}`
                            : "Dönüştürmek istediğiniz değeri yazın."}
                    </p>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={kopyala}
                        disabled={gecerliDeger === null}
                    >
                        {kopyalandi ? (
                            <Check size={17} aria-hidden="true" />
                        ) : (
                            <Copy size={17} aria-hidden="true" />
                        )}
                        {kopyalandi ? "Kopyalandı" : "Sonucu kopyala"}
                    </button>
                </div>

                {kategori.not && (
                    <p className="uc-note">
                        <Info size={17} aria-hidden="true" />
                        <span>{kategori.not}</span>
                    </p>
                )}
            </section>

            <section className="uc-card" aria-labelledby="uc-tum-baslik">
                <h2 id="uc-tum-baslik">
                    {gecerliDeger !== null
                        ? `${sayiyiYaz(gecerliDeger)} ${kaynak.sembol} diğer birimlerde`
                        : `Tüm ${kategori.ad.toLocaleLowerCase("tr")} birimleri`}
                </h2>
                <p className="uc-all-hint">Bir birime tıklayarak sonucu o birimde görün.</p>
                <ul className="uc-all">
                    {kategori.birimler.map((b) => {
                        const secili = b.kod === hedef.kod;
                        return (
                            <li key={b.kod}>
                                <button
                                    type="button"
                                    className={secili ? "is-active" : ""}
                                    aria-pressed={secili}
                                    onClick={() => setHedefKodu(b.kod)}
                                >
                                    <span className="uc-all-name">
                                        {b.ad}
                                        {!sembolAdla(b) && (
                                            <>
                                                {" "}
                                                <small>{b.sembol}</small>
                                            </>
                                        )}
                                    </span>
                                    <span className="uc-all-value">
                                        {gecerliDeger !== null
                                            ? sayiyiYaz(donustur(gecerliDeger, kaynak, b))
                                            : "—"}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </section>

            <p className="uc-privacy">
                Dönüşümler tarayıcınızda yapılır; girdiğiniz değerler hiçbir sunucuya
                gönderilmez.
            </p>
        </div>
    );
}
