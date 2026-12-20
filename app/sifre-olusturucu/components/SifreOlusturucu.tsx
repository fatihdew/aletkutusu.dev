"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Minus, Plus, RefreshCw } from "lucide-react";
import {
    EN_KISA_UZUNLUK,
    EN_UZUN_UZUNLUK,
    KARAKTER_TURLERI,
    VARSAYILAN_AYARLAR,
    gucuHesapla,
    karakterTuru,
    sifreOlustur,
    type KarakterTuru,
    type SifreAyarlari,
} from "../lib/sifre";

const TUR_BILGILERI: Record<KarakterTuru, { etiket: string; ornek: string }> = {
    buyuk: { etiket: "Büyük harf", ornek: "A–Z" },
    kucuk: { etiket: "Küçük harf", ornek: "a–z" },
    rakam: { etiket: "Rakam", ornek: "0–9" },
    sembol: { etiket: "Sembol", ornek: "!@#$%" },
};

type KopyalamaDurumu = "bekliyor" | "kopyalandi" | "hata";

export default function SifreOlusturucu() {
    const [ayarlar, setAyarlar] = useState<SifreAyarlari>(VARSAYILAN_AYARLAR);
    const [sifre, setSifre] = useState("");
    const [kopyalama, setKopyalama] = useState<KopyalamaDurumu>("bekliyor");

    useEffect(() => {
        // The password is generated only in the browser: rendering it on the server
        // would bake the same password into the static HTML for every visitor.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSifre(sifreOlustur(VARSAYILAN_AYARLAR));
    }, []);

    const guc = gucuHesapla(ayarlar);
    const seciliTurSayisi = KARAKTER_TURLERI.filter((tur) => ayarlar.turler[tur]).length;

    function ayarlariGuncelle(yeni: SifreAyarlari) {
        setAyarlar(yeni);
        setSifre(sifreOlustur(yeni));
        setKopyalama("bekliyor");
    }

    function uzunluguAyarla(uzunluk: number) {
        const sinirli = Math.min(EN_UZUN_UZUNLUK, Math.max(EN_KISA_UZUNLUK, uzunluk));
        ayarlariGuncelle({ ...ayarlar, uzunluk: sinirli });
    }

    function yenile() {
        setSifre(sifreOlustur(ayarlar));
        setKopyalama("bekliyor");
    }

    async function kopyala() {
        if (!sifre) return;
        try {
            await navigator.clipboard.writeText(sifre);
            setKopyalama("kopyalandi");
            window.setTimeout(() => setKopyalama("bekliyor"), 1800);
        } catch {
            setKopyalama("hata");
        }
    }

    return (
        <div className="pw-tool">
            <section className="pw-card pw-output" aria-label="Oluşturulan şifre">
                <div className="pw-password-row">
                    <output className="pw-password" aria-label="Şifre">
                        {sifre ? (
                            [...sifre].map((karakter, index) => (
                                <span key={index} className={`pw-char is-${karakterTuru(karakter)}`}>
                                    {karakter}
                                </span>
                            ))
                        ) : (
                            <span className="pw-placeholder">Şifre hazırlanıyor…</span>
                        )}
                    </output>
                    <button
                        type="button"
                        className="pw-icon-btn"
                        onClick={yenile}
                        aria-label="Yeni şifre oluştur"
                        title="Yeni şifre oluştur"
                    >
                        <RefreshCw size={19} aria-hidden="true" />
                    </button>
                </div>

                <div className="pw-strength">
                    <div
                        className={`pw-meter is-level-${guc.seviye}`}
                        role="meter"
                        aria-label="Şifre gücü"
                        aria-valuemin={0}
                        aria-valuemax={4}
                        aria-valuenow={guc.seviye}
                        aria-valuetext={guc.etiket}
                    >
                        {[1, 2, 3, 4].map((parca) => (
                            <span key={parca} className={parca <= guc.seviye ? "is-filled" : ""} />
                        ))}
                    </div>
                    <dl className="pw-stats">
                        <div>
                            <dt>Güç</dt>
                            <dd className={`pw-level is-level-${guc.seviye}`}>{guc.etiket}</dd>
                        </div>
                        <div>
                            <dt>Entropi</dt>
                            <dd>{Math.round(guc.entropi)} bit</dd>
                        </div>
                        <div>
                            <dt>Tahmini kırılma süresi</dt>
                            <dd>{guc.kirilmaSuresi}</dd>
                        </div>
                    </dl>
                    <p className="pw-note">
                        Kırılma süresi, saniyede 10 milyar tahmin yapabilen bir saldırgana göre
                        ortalama değerdir.
                    </p>
                </div>

                <div className="pw-actions">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={kopyala}
                        disabled={!sifre}
                    >
                        {kopyalama === "kopyalandi" ? (
                            <Check size={18} aria-hidden="true" />
                        ) : (
                            <Copy size={18} aria-hidden="true" />
                        )}
                        {kopyalama === "kopyalandi" ? "Kopyalandı" : "Şifreyi kopyala"}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={yenile}>
                        <RefreshCw size={18} aria-hidden="true" />
                        Yeni şifre
                    </button>
                </div>
                <p className="pw-status" role="status">
                    {kopyalama === "hata" &&
                        "Kopyalanamadı. Şifreyi seçip elle kopyalayabilirsiniz."}
                </p>
            </section>

            <section className="pw-card pw-settings" aria-labelledby="pw-ayarlar-baslik">
                <h2 id="pw-ayarlar-baslik">Ayarlar</h2>

                <div className="pw-length">
                    <div className="pw-length-head">
                        <label htmlFor="pw-uzunluk">Uzunluk</label>
                        <div className="pw-stepper">
                            <button
                                type="button"
                                onClick={() => uzunluguAyarla(ayarlar.uzunluk - 1)}
                                disabled={ayarlar.uzunluk <= EN_KISA_UZUNLUK}
                                aria-label="Uzunluğu azalt"
                            >
                                <Minus size={16} aria-hidden="true" />
                            </button>
                            <span aria-hidden="true">{ayarlar.uzunluk}</span>
                            <button
                                type="button"
                                onClick={() => uzunluguAyarla(ayarlar.uzunluk + 1)}
                                disabled={ayarlar.uzunluk >= EN_UZUN_UZUNLUK}
                                aria-label="Uzunluğu artır"
                            >
                                <Plus size={16} aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                    <input
                        id="pw-uzunluk"
                        type="range"
                        min={EN_KISA_UZUNLUK}
                        max={EN_UZUN_UZUNLUK}
                        value={ayarlar.uzunluk}
                        onChange={(event) => uzunluguAyarla(Number(event.target.value))}
                        aria-valuetext={`${ayarlar.uzunluk} karakter`}
                    />
                    <div className="pw-range-labels" aria-hidden="true">
                        <span>{EN_KISA_UZUNLUK}</span>
                        <span>{EN_UZUN_UZUNLUK}</span>
                    </div>
                </div>

                <fieldset className="pw-types">
                    <legend>Karakter türleri</legend>
                    <div className="pw-type-grid">
                        {KARAKTER_TURLERI.map((tur) => {
                            const secili = ayarlar.turler[tur];
                            const sonSecili = secili && seciliTurSayisi === 1;
                            return (
                                <label
                                    key={tur}
                                    className={`pw-type ${secili ? "is-active" : ""}`}
                                    title={sonSecili ? "En az bir karakter türü seçili olmalı" : undefined}
                                >
                                    <input
                                        type="checkbox"
                                        checked={secili}
                                        disabled={sonSecili}
                                        onChange={(event) =>
                                            ayarlariGuncelle({
                                                ...ayarlar,
                                                turler: {
                                                    ...ayarlar.turler,
                                                    [tur]: event.target.checked,
                                                },
                                            })
                                        }
                                    />
                                    <span className="pw-type-text">
                                        <strong>{TUR_BILGILERI[tur].etiket}</strong>
                                        <small>{TUR_BILGILERI[tur].ornek}</small>
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                </fieldset>

                <label className="pw-option">
                    <input
                        type="checkbox"
                        checked={ayarlar.benzerleriCikar}
                        onChange={(event) =>
                            ayarlariGuncelle({
                                ...ayarlar,
                                benzerleriCikar: event.target.checked,
                            })
                        }
                    />
                    <span>
                        <strong>Benzer karakterleri çıkar</strong>
                        <small>0, O, o, 1, l ve I gibi karışabilen karakterler kullanılmaz.</small>
                    </span>
                </label>

                <p className="pw-privacy">
                    Şifreler tarayıcınızda, Web Crypto API ile üretilir. Hiçbir sunucuya
                    gönderilmez ve saklanmaz.
                </p>
            </section>
        </div>
    );
}
