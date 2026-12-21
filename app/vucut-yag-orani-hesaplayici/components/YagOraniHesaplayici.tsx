"use client";

import { useState } from "react";
import { Info, TriangleAlert } from "lucide-react";
import {
    BEL_BOY_SINIRLARI,
    BEL_KALCA_RISK,
    BEL_SINIRI,
    BOYUN_SINIRI,
    BOY_SINIRI,
    GOSTERGE_UST,
    IDEAL_OMUZ_BEL,
    KALCA_SINIRI,
    KATEGORILER,
    KILO_SINIRI,
    NAVY_KATSAYILARI,
    OMUZ_SINIRI,
    gecerliBel,
    gecerliBoy,
    gecerliBoyun,
    gecerliKalca,
    gecerliKilo,
    gecerliOmuz,
    kategoriUstu,
    kiloKarsiligi,
    yagOraniHesapla,
    type Cinsiyet,
    type DurumKodu,
    type Hesaplama,
} from "../lib/yagOrani";

const ONDALIK = new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
});
const IKI = new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});
const SAYI = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 3 });

const EKSI = "\u2212";

const yuzde = (deger: number) => `%${ONDALIK.format(deger)}`;

function sinirHatasi(
    deger: number | undefined,
    gecerli: boolean,
    ad: string,
    sinir: { min: number; max: number },
    birim: string
) {
    return deger !== undefined && !gecerli
        ? `${ad} ${sinir.min}–${sinir.max} ${birim} arasında olmalı.`
        : undefined;
}

/** Colour stops of a sex's gauge, from its essential fat bound to its upper end. */
function gostergeParcalari(cinsiyet: Cinsiyet) {
    const altUc = KATEGORILER[0].alt[cinsiyet];
    const ustUc = GOSTERGE_UST[cinsiyet];
    const genislik = ustUc - altUc;
    return KATEGORILER.map((k) => {
        const ust = Math.min(kategoriUstu(k.kod, cinsiyet) ?? ustUc, ustUc);
        return {
            kod: k.kod,
            genislik: ((ust - Math.max(k.alt[cinsiyet], altUc)) / genislik) * 100,
        };
    });
}

function gostergeIsaretleri(cinsiyet: Cinsiyet) {
    const altUc = KATEGORILER[0].alt[cinsiyet];
    const genislik = GOSTERGE_UST[cinsiyet] - altUc;
    return KATEGORILER.slice(1).map((k) => ({
        deger: k.alt[cinsiyet],
        konum: ((k.alt[cinsiyet] - altUc) / genislik) * 100,
    }));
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
    ipucu?: string;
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
    ipucu,
    hata,
}: SayiAlaniProps) {
    const aciklamaId = hata ? `${id}-hata` : ipucu ? `${id}-ipucu` : undefined;
    return (
        <div className="bf-field">
            <label htmlFor={id}>
                {etiket}
                {ek && <span className="bf-optional">{ek}</span>}
            </label>
            <span className={`bf-input-wrap ${hata ? "has-error" : ""}`}>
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
                    aria-describedby={aciklamaId}
                    onChange={(event) =>
                        onChange(
                            event.target.value === "" ? undefined : event.target.valueAsNumber
                        )
                    }
                />
                <span aria-hidden="true">{birim}</span>
            </span>
            {hata ? (
                <small id={`${id}-hata`} className="bf-field-error">
                    {hata}
                </small>
            ) : ipucu ? (
                <small id={`${id}-ipucu`} className="bf-hint">
                    {ipucu}
                </small>
            ) : (
                <span aria-hidden="true" />
            )}
        </div>
    );
}

interface OranSatiriProps {
    ad: string;
    aciklama: string;
    deger: string;
    durum?: { kod: DurumKodu; ad: string };
}

function OranSatiri({ ad, aciklama, deger, durum }: OranSatiriProps) {
    return (
        <li className={durum ? `bf-durum-${durum.kod}` : undefined}>
            <span className="bf-ratio-name">
                <strong>{ad}</strong>
                <small>{aciklama}</small>
            </span>
            <span className="bf-ratio-value">
                <strong>{deger}</strong>
                {durum && <span className="bf-ratio-badge">{durum.ad}</span>}
            </span>
        </li>
    );
}

export default function YagOraniHesaplayici() {
    const [cinsiyet, setCinsiyet] = useState<Cinsiyet | undefined>();
    const [boy, setBoy] = useState<number | undefined>();
    const [kilo, setKilo] = useState<number | undefined>();
    const [boyun, setBoyun] = useState<number | undefined>();
    const [bel, setBel] = useState<number | undefined>();
    const [kalca, setKalca] = useState<number | undefined>();
    const [omuz, setOmuz] = useState<number | undefined>();

    const erkek = cinsiyet === "erkek";
    const kalcaGecerli = gecerliKalca(kalca);
    const omuzGecerli = gecerliOmuz(omuz);
    const belBoyundanKucuk =
        erkek && gecerliBel(bel) && gecerliBoyun(boyun) && bel <= boyun;

    const boyHatasi = sinirHatasi(boy, gecerliBoy(boy), "Boy", BOY_SINIRI, "cm");
    const kiloHatasi = sinirHatasi(kilo, gecerliKilo(kilo), "Kilo", KILO_SINIRI, "kg");
    const boyunHatasi = sinirHatasi(
        boyun,
        gecerliBoyun(boyun),
        "Boyun çevresi",
        BOYUN_SINIRI,
        "cm"
    );
    const belHatasi = belBoyundanKucuk
        ? "Bel çevresi boyun çevresinden büyük olmalı."
        : sinirHatasi(bel, gecerliBel(bel), "Bel çevresi", BEL_SINIRI, "cm");
    const kalcaHatasi = sinirHatasi(kalca, kalcaGecerli, "Kalça çevresi", KALCA_SINIRI, "cm");
    const omuzHatasi = sinirHatasi(omuz, omuzGecerli, "Omuz çevresi", OMUZ_SINIRI, "cm");

    let hesaplama: Hesaplama | null = null;
    if (
        cinsiyet &&
        gecerliBoy(boy) &&
        gecerliKilo(kilo) &&
        gecerliBoyun(boyun) &&
        gecerliBel(bel) &&
        !belBoyundanKucuk &&
        (erkek || kalcaGecerli)
    ) {
        hesaplama = yagOraniHesapla({
            cinsiyet,
            boyCm: boy,
            kiloKg: kilo,
            boyunCm: boyun,
            belCm: bel,
            kalcaCm: kalcaGecerli ? kalca : undefined,
            omuzCm: erkek && omuzGecerli ? omuz : undefined,
        });
    }
    const sonuc = hesaplama?.durum === "tamam" ? hesaplama.sonuc : null;

    const eksikler = [
        !cinsiyet && "cinsiyet",
        !gecerliBoy(boy) && "boy",
        !gecerliKilo(kilo) && "kilo",
        !gecerliBoyun(boyun) && "boyun çevresi",
        (!gecerliBel(bel) || belBoyundanKucuk) && "bel çevresi",
        !erkek && !kalcaGecerli && "kalça çevresi",
    ].filter(Boolean);

    let rozet = "Ölçülerinizi girin";
    let aciklama = `Sonuç için gerekenler: ${eksikler.join(", ")}.`;
    if (sonuc) {
        rozet = sonuc.kategori.ad;
        aciklama = sonuc.kategori.aciklama;
    } else if (hesaplama?.durum === "gercekdisi") {
        rozet = "Ölçüleri kontrol edin";
        aciklama =
            "Bu ölçüler gerçek dışı düşük bir sonuç veriyor. Bel ve boyun çevrenizi doğru yerden ölçtüğünüzden emin olun.";
    }

    let uyari: string | undefined;
    if (sonuc && cinsiyet && sonuc.yagOrani < KATEGORILER[0].alt[cinsiyet]) {
        uyari = `Sonuç, ${erkek ? "erkekler" : "kadınlar"} için temel yağ düzeyinin (%${KATEGORILER[0].alt[cinsiyet]}) altında. Bu çoğunlukla bir ölçüm hatasına işaret eder; ölçülerinizi tekrar alın.`;
    }

    let fitMetni = "—";
    if (sonuc) {
        if (sonuc.fitFazlasi === null) fitMetni = "Fit aralığından düşük";
        else if (sonuc.fitFazlasi === 0) fitMetni = "Fit aralığındasınız";
        else fitMetni = `≈ ${ONDALIK.format(sonuc.fitFazlasi)} kg yağ fazlası`;
    }

    const k = cinsiyet ? NAVY_KATSAYILARI[cinsiyet] : null;
    const formulMetni =
        sonuc && k
            ? `${SAYI.format(k.olcu)} × log(${IKI.format(sonuc.olcuInc)}) ${EKSI} ${SAYI.format(k.boy)} × log(${IKI.format(sonuc.boyInc)}) ${k.sabit < 0 ? EKSI : "+"} ${SAYI.format(Math.abs(k.sabit))} = ${yuzde(sonuc.yagOrani)}`
            : null;

    // On narrow screens the other sex's column is hidden once a sex is chosen.
    const sutunSinifi = (sutun: Cinsiyet) =>
        cinsiyet === sutun ? "is-selected" : cinsiyet ? "is-other" : undefined;

    const belIpucu =
        cinsiyet === "erkek"
            ? "Göbek deliği hizasından ölçün."
            : cinsiyet === "kadin"
              ? "Belin en ince yerinden ölçün."
              : "Erkekler göbek hizasından, kadınlar belin en ince yerinden.";

    return (
        <div className="bf-tool">
            <div className="bf-workspace">
                <section className="bf-card bf-form" aria-labelledby="bf-bilgiler">
                    <h2 id="bf-bilgiler">Ölçüleriniz</h2>

                    <fieldset className="bf-group">
                        <legend>Cinsiyet</legend>
                        <div className="bf-chips">
                            {(
                                [
                                    { deger: "kadin", etiket: "Kadın" },
                                    { deger: "erkek", etiket: "Erkek" },
                                ] as const
                            ).map((secenek) => (
                                <label
                                    key={secenek.deger}
                                    className={`bf-chip ${cinsiyet === secenek.deger ? "is-active" : ""}`}
                                >
                                    <input
                                        type="radio"
                                        name="bf-cinsiyet"
                                        value={secenek.deger}
                                        checked={cinsiyet === secenek.deger}
                                        onChange={() => setCinsiyet(secenek.deger)}
                                    />
                                    <span>{secenek.etiket}</span>
                                </label>
                            ))}
                        </div>
                    </fieldset>

                    <div className="bf-fields">
                        <SayiAlani
                            id="yag-boy"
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
                            id="yag-kilo"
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
                            id="yag-boyun"
                            etiket="Boyun çevresi"
                            birim="cm"
                            deger={boyun}
                            onChange={setBoyun}
                            min={BOYUN_SINIRI.min}
                            max={BOYUN_SINIRI.max}
                            step={0.5}
                            ornek="37"
                            ipucu="Âdem elmasının hemen altından ölçün."
                            hata={boyunHatasi}
                        />
                        <SayiAlani
                            id="yag-bel"
                            etiket="Bel çevresi"
                            birim="cm"
                            deger={bel}
                            onChange={setBel}
                            min={BEL_SINIRI.min}
                            max={BEL_SINIRI.max}
                            step={0.5}
                            ornek="82"
                            ipucu={belIpucu}
                            hata={belHatasi}
                        />
                        <SayiAlani
                            id="yag-kalca"
                            etiket="Kalça çevresi"
                            ek={
                                erkek
                                    ? "isteğe bağlı"
                                    : cinsiyet === undefined
                                      ? "kadınlarda gerekli"
                                      : undefined
                            }
                            birim="cm"
                            deger={kalca}
                            onChange={setKalca}
                            min={KALCA_SINIRI.min}
                            max={KALCA_SINIRI.max}
                            step={0.5}
                            ornek="98"
                            ipucu="Kalçanın en geniş yerinden ölçün."
                            hata={kalcaHatasi}
                        />
                        {erkek && (
                            <SayiAlani
                                id="yag-omuz"
                                etiket="Omuz çevresi"
                                ek="isteğe bağlı"
                                birim="cm"
                                deger={omuz}
                                onChange={setOmuz}
                                min={OMUZ_SINIRI.min}
                                max={OMUZ_SINIRI.max}
                                step={0.5}
                                ornek="118"
                                ipucu="Omuzların en geniş yerinden, kollar yanda."
                                hata={omuzHatasi}
                            />
                        )}
                    </div>

                    <p className="bf-note">
                        <Info size={17} aria-hidden="true" />
                        <span>
                            Mezurayı tene değecek ama sıkmayacak şekilde, yere paralel tutun.
                            Bel ölçüsünü nefesinizi rahatça verdikten sonra alın. En tutarlı
                            sonuç için sabah, aç karnına ölçün.
                        </span>
                    </p>
                    <p className="bf-privacy">
                        Ölçüleriniz tarayıcınızda hesaplanır; hiçbir sunucuya gönderilmez.
                    </p>
                </section>

                <section
                    className={`bf-card bf-result ${sonuc ? `bf-cat-${sonuc.kategori.kod}` : "is-empty"}`}
                    aria-labelledby="bf-sonuc"
                >
                    <span id="bf-sonuc" className="bf-result-label">
                        Vücut yağ oranınız
                    </span>
                    <div className="bf-summary" role="status">
                        <strong className="bf-value">{sonuc ? yuzde(sonuc.yagOrani) : "—"}</strong>
                        <span className="bf-badge">{rozet}</span>
                        <p>{aciklama}</p>
                    </div>

                    {uyari && (
                        <p className="bf-warning">
                            <TriangleAlert size={17} aria-hidden="true" />
                            <span>{uyari}</span>
                        </p>
                    )}

                    <div className="bf-gauge" aria-hidden="true">
                        <div className="bf-gauge-bar">
                            {cinsiyet &&
                                gostergeParcalari(cinsiyet).map((parca) => (
                                    <span
                                        key={parca.kod}
                                        className={`bf-cat-${parca.kod}`}
                                        style={{ width: `${parca.genislik}%` }}
                                    />
                                ))}
                        </div>
                        {sonuc && (
                            <span
                                className="bf-gauge-marker"
                                style={{ left: `${sonuc.gostergeKonumu}%` }}
                            />
                        )}
                        <div className="bf-gauge-ticks">
                            {cinsiyet &&
                                gostergeIsaretleri(cinsiyet).map((isaret) => (
                                    <span key={isaret.deger} style={{ left: `${isaret.konum}%` }}>
                                        %{isaret.deger}
                                    </span>
                                ))}
                        </div>
                    </div>

                    <dl className="bf-details">
                        <div>
                            <dt>Yağ kütlesi</dt>
                            <dd>{sonuc ? `${ONDALIK.format(sonuc.yagKutlesi)} kg` : "—"}</dd>
                        </div>
                        <div>
                            <dt>Yağsız kütle</dt>
                            <dd>{sonuc ? `${ONDALIK.format(sonuc.yagsizKutle)} kg` : "—"}</dd>
                        </div>
                        <div>
                            <dt>Fit aralığına göre</dt>
                            <dd>{fitMetni}</dd>
                        </div>
                        <div>
                            <dt>Vücut kitle indeksi</dt>
                            <dd>{sonuc ? ONDALIK.format(sonuc.vki) : "—"}</dd>
                        </div>
                    </dl>

                    {formulMetni && (
                        <p className="bf-formula">
                            ABD Donanması formülü, ölçüler inç cinsinden:
                            <br />
                            {formulMetni}
                        </p>
                    )}
                </section>
            </div>

            <div className="bf-panels">
                <section className="bf-card bf-ratios" aria-labelledby="bf-oranlar">
                    <h2 id="bf-oranlar">Vücut ölçüsü oranları</h2>
                    <p className="bf-card-intro">
                        Yağ oranının yanında, yağın nerede toplandığını gösteren oranlar.
                    </p>
                    <ul className="bf-ratio-list">
                        <OranSatiri
                            ad="Bel / boy oranı"
                            aciklama={`${SAYI.format(BEL_BOY_SINIRLARI.artmis)}'in altı sağlıklı kabul edilir.`}
                            deger={sonuc ? IKI.format(sonuc.belBoy.deger) : "—"}
                            durum={sonuc ? { kod: sonuc.belBoy.durum, ad: sonuc.belBoy.ad } : undefined}
                        />
                        <OranSatiri
                            ad="Bel / kalça oranı"
                            aciklama={
                                cinsiyet
                                    ? `${IKI.format(BEL_KALCA_RISK[cinsiyet])} ve üzeri artmış risk sayılır.`
                                    : `Risk sınırı kadınlarda ${IKI.format(BEL_KALCA_RISK.kadin)}, erkeklerde ${IKI.format(BEL_KALCA_RISK.erkek)}.`
                            }
                            deger={
                                sonuc?.belKalca
                                    ? IKI.format(sonuc.belKalca.deger)
                                    : sonuc
                                      ? "Kalça gerekli"
                                      : "—"
                            }
                            durum={
                                sonuc?.belKalca
                                    ? { kod: sonuc.belKalca.durum, ad: sonuc.belKalca.ad }
                                    : undefined
                            }
                        />
                        {erkek && (
                            <OranSatiri
                                ad="Omuz / bel oranı"
                                aciklama={`İdeal kabul edilen oran yaklaşık ${ONDALIK.format(IDEAL_OMUZ_BEL)}.`}
                                deger={
                                    sonuc?.omuzBel
                                        ? IKI.format(sonuc.omuzBel)
                                        : sonuc
                                          ? "Omuz gerekli"
                                          : "—"
                                }
                            />
                        )}
                        {erkek && (
                            <OranSatiri
                                ad="FFMI (yağsız kütle indeksi)"
                                aciklama="Boya göre düzeltilmiş kas kütlesi ölçüsü."
                                deger={sonuc?.ffmi ? ONDALIK.format(sonuc.ffmi.deger) : "—"}
                                durum={
                                    sonuc?.ffmi ? { kod: "notr", ad: sonuc.ffmi.ad } : undefined
                                }
                            />
                        )}
                    </ul>
                    <p className="bf-source">
                        Bel/boy sınırları NICE&apos;ın, bel/kalça sınırları Dünya Sağlık
                        Örgütü&apos;nün yetişkinler için önerdiği değerlerdir.
                        {erkek &&
                            " FFMI'da 18–20 ortalama, 20–22 atletik, 22–25 kaslı kabul edilir; 25, ilaç kullanmayan erkeklerde gözlenen üst sınır olarak bilinir."}
                    </p>
                </section>

                <section className="bf-card bf-categories" aria-labelledby="bf-kategoriler">
                    <h2 id="bf-kategoriler">Yağ oranı kategorileri</h2>
                    <table>
                        <thead>
                            <tr>
                                <th scope="col">Kategori</th>
                                <th scope="col" className={sutunSinifi("kadin")}>
                                    Kadın
                                </th>
                                <th scope="col" className={sutunSinifi("erkek")}>
                                    Erkek
                                </th>
                                <th scope="col">Sizin için kilo</th>
                            </tr>
                        </thead>
                        <tbody>
                            {KATEGORILER.map((kategori) => {
                                const guncel = sonuc?.kategori.kod === kategori.kod;
                                let kiloAraligi = "—";
                                if (sonuc && cinsiyet) {
                                    const alt = kiloKarsiligi(
                                        sonuc.yagsizKutle,
                                        kategori.alt[cinsiyet]
                                    );
                                    const ust = kategoriUstu(kategori.kod, cinsiyet);
                                    kiloAraligi =
                                        ust === null
                                            ? `${ONDALIK.format(alt)} kg ve üzeri`
                                            : `${ONDALIK.format(alt)} – ${ONDALIK.format(kiloKarsiligi(sonuc.yagsizKutle, ust - 0.1))} kg`;
                                }
                                return (
                                    <tr
                                        key={kategori.kod}
                                        className={`bf-cat-${kategori.kod} ${guncel ? "is-current" : ""}`}
                                        aria-current={guncel ? "true" : undefined}
                                    >
                                        <td>
                                            <span className="bf-dot" aria-hidden="true" />
                                            {kategori.ad}
                                        </td>
                                        <td className={sutunSinifi("kadin")}>
                                            {kategori.aralik.kadin}
                                        </td>
                                        <td className={sutunSinifi("erkek")}>
                                            {kategori.aralik.erkek}
                                        </td>
                                        <td>{kiloAraligi}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    <p className="bf-source">
                        Kategoriler Amerikan Egzersiz Konseyi&apos;nin (ACE) sınıflandırmasına
                        dayanır. &quot;Sizin için kilo&quot;, yağsız kütleniz aynı kalırsa o
                        kategoriye karşılık gelen kilodur.
                    </p>
                </section>
            </div>
        </div>
    );
}
