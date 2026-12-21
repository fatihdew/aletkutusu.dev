"use client";

import { useState } from "react";
import { Info, TriangleAlert } from "lucide-react";
import {
    AKTIVITELER,
    ALT_SINIR,
    BOY_SINIRI,
    FORMULLER,
    HEDEFLER,
    KG_BASINA_KALORI,
    KILO_SINIRI,
    LIF_1000_KCAL,
    REFERANS_VKI,
    SU_ML_KG,
    VARSAYILAN_HEDEF,
    YAG_ORANI,
    YAG_SINIRI,
    YAS_SINIRI,
    gecerliBoy,
    gecerliKilo,
    gecerliYag,
    gecerliYas,
    kaloriHesapla,
    type AktiviteKodu,
    type Cinsiyet,
    type FormulKodu,
    type HedefKodu,
    type HedefYonu,
} from "../lib/kalori";

const TAM = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const SAYI = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 3 });
const ONDALIK = new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
});

const EKSI = "\u2212";

function isaretliKg(kg: number) {
    if (kg === 0) return "Sabit";
    return `${kg < 0 ? EKSI : "+"}${SAYI.format(Math.abs(kg))} kg`;
}

const YON_SECENEKLERI: { deger: HedefYonu; etiket: string }[] = [
    { deger: "ver", etiket: "Kilo vermek" },
    { deger: "koru", etiket: "Kilomu korumak" },
    { deger: "al", etiket: "Kilo almak" },
];

function formulMetni(formul: FormulKodu, cinsiyet: Cinsiyet | undefined): string[] {
    if (formul === "mifflin") {
        const temel = "10 × kilo + 6,25 × boy − 5 × yaş";
        if (cinsiyet === "erkek") return [`${temel} + 5`];
        if (cinsiyet === "kadin") return [`${temel} − 161`];
        return [`${temel} + 5 (erkek)`, `${temel} − 161 (kadın)`];
    }
    if (formul === "harris") {
        const erkek = "88,362 + 13,397 × kilo + 4,799 × boy − 5,677 × yaş";
        const kadin = "447,593 + 9,247 × kilo + 3,098 × boy − 4,330 × yaş";
        if (cinsiyet === "erkek") return [erkek];
        if (cinsiyet === "kadin") return [kadin];
        return [`Erkek: ${erkek}`, `Kadın: ${kadin}`];
    }
    return ["370 + 21,6 × yağsız kütle"];
}

interface SayiAlaniProps {
    id: string;
    etiket: string;
    ek?: string;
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
    ek,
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
        <div className="cal-field">
            <label htmlFor={id}>
                {etiket}
                {ek && <span className="cal-optional">{ek}</span>}
            </label>
            <span className={`cal-input-wrap ${hata ? "has-error" : ""}`}>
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
                <small id={`${id}-hata`} className="cal-field-error">
                    {hata}
                </small>
            )}
        </div>
    );
}

interface SecenekGrubuProps<T extends string> {
    ad: string;
    etiket: string;
    secenekler: { deger: T; etiket: string; devreDisi?: boolean }[];
    secili: T | undefined;
    onChange: (deger: T) => void;
    ipucu?: string;
}

function SecenekGrubu<T extends string>({
    ad,
    etiket,
    secenekler,
    secili,
    onChange,
    ipucu,
}: SecenekGrubuProps<T>) {
    return (
        <fieldset className="cal-group">
            <legend>{etiket}</legend>
            <div className="cal-chips">
                {secenekler.map((secenek) => (
                    <label
                        key={secenek.deger}
                        className={`cal-chip ${secili === secenek.deger ? "is-active" : ""}`}
                    >
                        <input
                            type="radio"
                            name={ad}
                            value={secenek.deger}
                            checked={secili === secenek.deger}
                            disabled={secenek.devreDisi}
                            onChange={() => onChange(secenek.deger)}
                        />
                        <span>{secenek.etiket}</span>
                    </label>
                ))}
            </div>
            {ipucu && <small className="cal-hint">{ipucu}</small>}
        </fieldset>
    );
}

export default function KaloriHesaplayici() {
    const [cinsiyet, setCinsiyet] = useState<Cinsiyet | undefined>();
    const [yas, setYas] = useState<number | undefined>();
    const [boy, setBoy] = useState<number | undefined>();
    const [kilo, setKilo] = useState<number | undefined>();
    const [yag, setYag] = useState<number | undefined>();
    const [aktivite, setAktivite] = useState<AktiviteKodu | undefined>();
    const [hedefKodu, setHedefKodu] = useState<HedefKodu>("koru");
    const [formul, setFormul] = useState<FormulKodu>("mifflin");

    const yagVar = gecerliYag(yag);
    const etkinFormul = formul === "katch" && !yagVar ? "mifflin" : formul;
    const hedef = HEDEFLER.find((h) => h.kod === hedefKodu) ?? HEDEFLER[3];

    const sonuc =
        cinsiyet && gecerliYas(yas) && gecerliBoy(boy) && gecerliKilo(kilo) && aktivite
            ? kaloriHesapla(
                  {
                      cinsiyet,
                      yas,
                      boyCm: boy,
                      kiloKg: kilo,
                      yagYuzdesi: yagVar ? yag : undefined,
                  },
                  etkinFormul,
                  aktivite,
                  hedefKodu
              )
            : null;

    const yasHatasi =
        yas !== undefined && !gecerliYas(yas)
            ? `Yaş ${YAS_SINIRI.min}–${YAS_SINIRI.max} arasında olmalı.`
            : undefined;
    const boyHatasi =
        boy !== undefined && !gecerliBoy(boy)
            ? `Boy ${BOY_SINIRI.min}–${BOY_SINIRI.max} cm arasında olmalı.`
            : undefined;
    const kiloHatasi =
        kilo !== undefined && !gecerliKilo(kilo)
            ? `Kilo ${KILO_SINIRI.min}–${KILO_SINIRI.max} kg arasında olmalı.`
            : undefined;
    const yagHatasi =
        yag !== undefined && !yagVar
            ? `Yağ oranı %${YAG_SINIRI.min}–%${YAG_SINIRI.max} arasında olmalı.`
            : undefined;

    const eksikler = [
        !cinsiyet && "cinsiyet",
        !gecerliYas(yas) && "yaş",
        !gecerliBoy(boy) && "boy",
        !gecerliKilo(kilo) && "kilo",
        !aktivite && "aktivite düzeyi",
    ].filter(Boolean);

    let rozet = "Bilgilerinizi girin";
    let aciklama = `Sonuç için gerekenler: ${eksikler.join(", ")}.`;
    if (sonuc) {
        const kg = SAYI.format(Math.abs(sonuc.hedef.haftalikKg));
        const fark = TAM.format(Math.abs(sonuc.fark));
        if (sonuc.hedef.yon === "koru") {
            rozet = sonuc.hedef.ad;
            aciklama = "Bu kadar kalori aldığınızda kilonuz aşağı yukarı sabit kalır.";
        } else if (sonuc.hedef.yon === "ver") {
            rozet = `${sonuc.hedef.ad} · haftada ${kg} kg`;
            aciklama = `Koruma kalorinizden günde ${fark} kcal eksik; haftada yaklaşık ${kg} kg kayıp beklenir.`;
        } else {
            rozet = `${sonuc.hedef.ad} · haftada ${kg} kg`;
            aciklama = `Koruma kalorinizden günde ${fark} kcal fazla; haftada yaklaşık ${kg} kg artış beklenir.`;
        }
    }

    let uyari: string | undefined;
    if (sonuc?.altSinirinAltinda) {
        uyari = `Bu hedef, ${cinsiyet === "erkek" ? "erkekler" : "kadınlar"} için genel olarak önerilen en düşük günlük alımın (${TAM.format(sonuc.altSinir)} kcal) altında. Doktor veya diyetisyen gözetimi olmadan uygulamayın; daha yavaş bir hedef seçin.`;
    } else if (sonuc?.bmrAltinda) {
        uyari = `Bu hedef bazal metabolizmanızın (${TAM.format(sonuc.bmr)} kcal) altında. Uzun süre bu düzeyde beslenmek kas kaybına ve halsizliğe yol açabilir; daha yavaş bir hedef düşünün.`;
    }

    const formulAdi = (kod: FormulKodu) => FORMULLER.find((f) => f.kod === kod)?.ad ?? kod;
    const makro = sonuc?.makrolar;
    const hizSecenekleri = HEDEFLER.filter((h) => h.yon === hedef.yon)
        .sort((a, b) => Math.abs(a.haftalikKg) - Math.abs(b.haftalikKg))
        .map((h) => ({ deger: h.kod, etiket: `${SAYI.format(Math.abs(h.haftalikKg))} kg` }));

    return (
        <div className="cal-tool">
            <div className="cal-workspace">
                <section className="cal-card cal-form" aria-labelledby="cal-bilgiler">
                    <h2 id="cal-bilgiler">Bilgileriniz</h2>

                    <SecenekGrubu
                        ad="cal-cinsiyet"
                        etiket="Cinsiyet"
                        secenekler={[
                            { deger: "kadin", etiket: "Kadın" },
                            { deger: "erkek", etiket: "Erkek" },
                        ]}
                        secili={cinsiyet}
                        onChange={setCinsiyet}
                    />

                    <div className="cal-fields">
                        <SayiAlani
                            id="kalori-yas"
                            etiket="Yaş"
                            birim="yıl"
                            deger={yas}
                            onChange={setYas}
                            min={YAS_SINIRI.min}
                            max={YAS_SINIRI.max}
                            step={1}
                            ornek="30"
                            hata={yasHatasi}
                        />
                        <SayiAlani
                            id="kalori-boy"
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
                            id="kalori-kilo"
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
                        <SayiAlani
                            id="kalori-yag"
                            etiket="Yağ oranı"
                            ek="isteğe bağlı"
                            birim="%"
                            deger={yag}
                            onChange={setYag}
                            min={YAG_SINIRI.min}
                            max={YAG_SINIRI.max}
                            step={0.1}
                            ornek="22"
                            hata={yagHatasi}
                        />
                    </div>

                    <fieldset className="cal-group">
                        <legend>Aktivite düzeyi</legend>
                        <div className="cal-activities">
                            {AKTIVITELER.map((secenek) => (
                                <label
                                    key={secenek.kod}
                                    className={`cal-activity ${aktivite === secenek.kod ? "is-active" : ""}`}
                                >
                                    <input
                                        type="radio"
                                        name="cal-aktivite"
                                        value={secenek.kod}
                                        checked={aktivite === secenek.kod}
                                        onChange={() => setAktivite(secenek.kod)}
                                    />
                                    <span className="cal-activity-text">
                                        <strong>{secenek.ad}</strong>
                                        <small>{secenek.aciklama}</small>
                                    </span>
                                    <span className="cal-activity-factor">
                                        ×{SAYI.format(secenek.katsayi)}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </fieldset>

                    <SecenekGrubu
                        ad="cal-hedef"
                        etiket="Hedefiniz"
                        secenekler={YON_SECENEKLERI}
                        secili={hedef.yon}
                        onChange={(yon) => setHedefKodu(VARSAYILAN_HEDEF[yon])}
                    />

                    {hedef.yon !== "koru" && (
                        <SecenekGrubu
                            ad="cal-hiz"
                            etiket={hedef.yon === "ver" ? "Haftalık kilo kaybı" : "Haftalık kilo artışı"}
                            secenekler={hizSecenekleri}
                            secili={hedefKodu}
                            onChange={setHedefKodu}
                        />
                    )}

                    <SecenekGrubu
                        ad="cal-formul"
                        etiket="Hesaplama formülü"
                        secenekler={FORMULLER.map((f) => ({
                            deger: f.kod,
                            etiket: f.ad,
                            devreDisi: f.kod === "katch" && !yagVar,
                        }))}
                        secili={etkinFormul}
                        onChange={setFormul}
                        ipucu={
                            yagVar
                                ? undefined
                                : "Katch-McArdle için yağ oranınızı girin."
                        }
                    />

                    <p className="cal-note">
                        <Info size={17} aria-hidden="true" />
                        <span>
                            Bu hesaplayıcı 18 yaş ve üzeri yetişkinler içindir. Gebelik,
                            emzirme ya da bir hastalık nedeniyle özel beslenmeniz gerekiyorsa
                            doktorunuza veya diyetisyeninize danışın.
                        </span>
                    </p>
                    <p className="cal-privacy">
                        Bilgileriniz tarayıcınızda hesaplanır; hiçbir sunucuya gönderilmez.
                    </p>
                </section>

                <section
                    className={`cal-card cal-result ${sonuc ? `is-${sonuc.hedef.yon}` : "is-empty"}`}
                    aria-labelledby="cal-sonuc"
                >
                    <span id="cal-sonuc" className="cal-result-label">
                        Günlük kalori hedefiniz
                    </span>
                    <div className="cal-summary" role="status">
                        <strong className="cal-value">
                            {sonuc ? TAM.format(sonuc.kalori) : "—"}
                        </strong>
                        <span className="cal-unit">kcal / gün</span>
                        <span className="cal-badge">{rozet}</span>
                        <p>{aciklama}</p>
                    </div>

                    {uyari && (
                        <p className="cal-warning">
                            <TriangleAlert size={17} aria-hidden="true" />
                            <span>{uyari}</span>
                        </p>
                    )}

                    <dl className="cal-details">
                        <div>
                            <dt>Bazal metabolizma (BMR)</dt>
                            <dd>{sonuc ? `${TAM.format(sonuc.bmr)} kcal` : "—"}</dd>
                        </div>
                        <div>
                            <dt>Koruma kalorisi (TDEE)</dt>
                            <dd>{sonuc ? `${TAM.format(sonuc.tdee)} kcal` : "—"}</dd>
                        </div>
                        <div>
                            <dt>Formül</dt>
                            <dd>{formulAdi(etkinFormul)}</dd>
                        </div>
                        <div>
                            <dt>Aktivite katsayısı</dt>
                            <dd>{sonuc ? `×${SAYI.format(sonuc.katsayi)}` : "—"}</dd>
                        </div>
                    </dl>

                    {sonuc && (
                        <p className="cal-formula">
                            {TAM.format(sonuc.bmr)} × {SAYI.format(sonuc.katsayi)} ={" "}
                            {TAM.format(sonuc.tdee)} kcal
                            {sonuc.fark !== 0 &&
                                ` ${sonuc.fark < 0 ? EKSI : "+"} ${TAM.format(Math.abs(sonuc.fark))} = ${TAM.format(sonuc.kalori)} kcal`}
                        </p>
                    )}
                </section>
            </div>

            <div className="cal-panels">
                <section className="cal-card cal-macros" aria-labelledby="cal-makrolar">
                    <h2 id="cal-makrolar">Makro besinler</h2>
                    <p className="cal-card-intro">
                        {!sonuc
                            ? "Bilgilerinizi girdiğinizde protein, yağ ve karbonhidrat miktarları burada görünür."
                            : sonuc.altSinirinAltinda
                              ? `Hedefiniz önerilen alt sınırın altında olduğu için dağılım, en düşük önerilen alım olan ${TAM.format(sonuc.makroKalori)} kcal üzerinden gösteriliyor.`
                              : `Günlük ${TAM.format(sonuc.kalori)} kcal hedefiniz için önerilen dağılım.`}
                    </p>

                    <div className="cal-macro-bar" aria-hidden="true">
                        {makro && (
                            <>
                                <span className="is-protein" style={{ width: `${makro.yuzde.protein}%` }} />
                                <span className="is-yag" style={{ width: `${makro.yuzde.yag}%` }} />
                                <span
                                    className="is-karbonhidrat"
                                    style={{ width: `${makro.yuzde.karbonhidrat}%` }}
                                />
                            </>
                        )}
                    </div>

                    <ul className="cal-macro-list">
                        <li className="is-protein">
                            <span className="cal-macro-dot" aria-hidden="true" />
                            <span className="cal-macro-name">
                                <strong>Protein</strong>
                                <small>
                                    {makro && sonuc
                                        ? `${SAYI.format(makro.proteinKatsayisi)} g × ${SAYI.format(sonuc.referansKilo)} kg`
                                        : "Kilonuza ve hedefinize göre"}
                                </small>
                            </span>
                            <span className="cal-macro-value">
                                <strong>{makro ? `${TAM.format(makro.proteinG)} g` : "—"}</strong>
                                {makro && (
                                    <small>
                                        {TAM.format(makro.proteinG * 4)} kcal · %{makro.yuzde.protein}
                                    </small>
                                )}
                            </span>
                        </li>
                        <li className="is-yag">
                            <span className="cal-macro-dot" aria-hidden="true" />
                            <span className="cal-macro-name">
                                <strong>Yağ</strong>
                                <small>Kalorinin %{YAG_ORANI * 100}&apos;u</small>
                            </span>
                            <span className="cal-macro-value">
                                <strong>{makro ? `${TAM.format(makro.yagG)} g` : "—"}</strong>
                                {makro && (
                                    <small>
                                        {TAM.format(makro.yagG * 9)} kcal · %{makro.yuzde.yag}
                                    </small>
                                )}
                            </span>
                        </li>
                        <li className="is-karbonhidrat">
                            <span className="cal-macro-dot" aria-hidden="true" />
                            <span className="cal-macro-name">
                                <strong>Karbonhidrat</strong>
                                <small>Kalan kalori</small>
                            </span>
                            <span className="cal-macro-value">
                                <strong>
                                    {makro ? `${TAM.format(makro.karbonhidratG)} g` : "—"}
                                </strong>
                                {makro && (
                                    <small>
                                        {TAM.format(makro.karbonhidratG * 4)} kcal · %
                                        {makro.yuzde.karbonhidrat}
                                    </small>
                                )}
                            </span>
                        </li>
                    </ul>

                    <dl className="cal-extras">
                        <div>
                            <dt>Lif</dt>
                            <dd>{makro ? `${TAM.format(makro.lifG)} g` : "—"}</dd>
                            <small>1.000 kcal başına {LIF_1000_KCAL} g</small>
                        </div>
                        <div>
                            <dt>Su</dt>
                            <dd>
                                {makro
                                    ? `${ONDALIK.format(makro.suLitre.alt)} – ${ONDALIK.format(makro.suLitre.ust)} litre`
                                    : "—"}
                            </dd>
                            <small>
                                Kilo başına {SU_ML_KG.alt}–{SU_ML_KG.ust} ml
                            </small>
                        </div>
                    </dl>

                    {sonuc && kilo !== undefined && sonuc.referansKilo < kilo && (
                        <p className="cal-source">
                            Vücut kitle indeksiniz {REFERANS_VKI}&apos;in üzerinde olduğu için
                            protein ve su, boyunuza göre VKİ {REFERANS_VKI}&apos;e karşılık
                            gelen {SAYI.format(sonuc.referansKilo)} kg üzerinden hesaplandı.
                        </p>
                    )}
                </section>

                <section className="cal-card cal-goals" aria-labelledby="cal-hedefler">
                    <h2 id="cal-hedefler">Hedeflere göre günlük kalori</h2>
                    <table>
                        <thead>
                            <tr>
                                <th scope="col">Hedef</th>
                                <th scope="col">Haftalık</th>
                                <th scope="col">Günlük kalori</th>
                            </tr>
                        </thead>
                        <tbody>
                            {HEDEFLER.map((h, index) => {
                                const satir = sonuc?.hedefler[index];
                                const guncel = h.kod === hedefKodu;
                                return (
                                    <tr
                                        key={h.kod}
                                        className={`is-${h.yon} ${guncel ? "is-current" : ""}`}
                                        aria-current={guncel ? "true" : undefined}
                                    >
                                        <td>
                                            {h.ad}
                                            {guncel && <span className="cal-you">Seçili</span>}
                                        </td>
                                        <td>{isaretliKg(h.haftalikKg)}</td>
                                        <td className={satir?.altSinirinAltinda ? "is-low" : undefined}>
                                            {satir ? `${TAM.format(satir.kalori)} kcal` : "—"}
                                            {satir?.altSinirinAltinda && (
                                                <TriangleAlert
                                                    size={15}
                                                    role="img"
                                                    aria-label="Önerilen alt sınırın altında"
                                                />
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    <p className="cal-source">
                        Tahminler, 1 kg vücut ağırlığının yaklaşık{" "}
                        {TAM.format(KG_BASINA_KALORI)} kcal&apos;ye karşılık geldiği
                        varsayımına dayanır. Uyarı işaretli değerler, kadınlarda{" "}
                        {TAM.format(ALT_SINIR.kadin)}, erkeklerde {TAM.format(ALT_SINIR.erkek)}{" "}
                        kcal olan genel alt sınırın altındadır.
                    </p>
                </section>
            </div>

            <section className="cal-card cal-formulas" aria-labelledby="cal-formuller">
                <h2 id="cal-formuller">Formüllere göre bazal metabolizma</h2>
                <div className="cal-formula-grid">
                    {FORMULLER.map((f) => {
                        const deger = sonuc?.karsilastirma[f.kod];
                        const guncel = f.kod === etkinFormul;
                        return (
                            <div
                                key={f.kod}
                                className={`cal-formula-card ${guncel ? "is-current" : ""}`}
                            >
                                <div className="cal-formula-head">
                                    <strong>{f.ad}</strong>
                                    {guncel && <span className="cal-you">Kullanılan</span>}
                                </div>
                                <small className="cal-formula-year">{f.yil}</small>
                                {f.kod === "katch" && !yagVar ? (
                                    <span className="cal-formula-value is-missing">
                                        Yağ oranı gerekli
                                    </span>
                                ) : (
                                    <span className="cal-formula-value">
                                        {deger ? `${TAM.format(deger)} kcal` : "—"}
                                    </span>
                                )}
                                {formulMetni(f.kod, cinsiyet).map((satir) => (
                                    <code key={satir}>{satir}</code>
                                ))}
                                {f.kod === "katch" && sonuc && sonuc.yagsizKutle !== null && (
                                    <small className="cal-formula-year">
                                        Yağsız kütleniz: {ONDALIK.format(sonuc.yagsizKutle)} kg
                                    </small>
                                )}
                            </div>
                        );
                    })}
                </div>
                <p className="cal-source">
                    Formüllerde kilo kg, boy cm, yaş yıl olarak kullanılır. Sağlıklı
                    yetişkinlerde en çok önerilen formül Mifflin-St Jeor&apos;dur.
                    Katch-McArdle cinsiyet ve yaş yerine yağsız kütleyi kullanır; yağ oranınız
                    güvenilir bir yöntemle ölçüldüyse, özellikle kaslı kişilerde daha isabetli
                    olabilir. Hepsi birer tahmindir; gerçek ihtiyacınız birkaç yüz kalori
                    farklı çıkabilir.
                </p>
            </section>
        </div>
    );
}
