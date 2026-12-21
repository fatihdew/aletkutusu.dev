export type Cinsiyet = "kadin" | "erkek";
export type KategoriKodu = "temel" | "sporcu" | "fit" | "ortalama" | "obez";
export type DurumKodu = "iyi" | "orta" | "yuksek" | "notr";

export interface YagKategorisi {
    kod: KategoriKodu;
    ad: string;
    /** Lower bound in body fat %, inclusive; the next category's bound is this one's upper limit. */
    alt: Record<Cinsiyet, number>;
    aralik: Record<Cinsiyet, string>;
    aciklama: string;
}

/** American Council on Exercise (ACE) body fat categories, with the gaps between them closed. */
export const KATEGORILER: YagKategorisi[] = [
    {
        kod: "temel",
        ad: "Temel yağ",
        alt: { kadin: 10, erkek: 2 },
        aralik: { kadin: "%10 – 13,9", erkek: "%2 – 5,9" },
        aciklama:
            "Vücudun temel işlevleri için gereken en düşük yağ düzeyindesiniz. Bu düzeyi uzun süre korumak önerilmez.",
    },
    {
        kod: "sporcu",
        ad: "Sporcu",
        alt: { kadin: 14, erkek: 6 },
        aralik: { kadin: "%14 – 20,9", erkek: "%6 – 13,9" },
        aciklama: "Düzenli ve yoğun antrenman yapan sporcularda görülen düşük yağ aralığındasınız.",
    },
    {
        kod: "fit",
        ad: "Fit",
        alt: { kadin: 21, erkek: 14 },
        aralik: { kadin: "%21 – 24,9", erkek: "%14 – 17,9" },
        aciklama: "Formda ve aktif kişilerde görülen sağlıklı aralıktasınız.",
    },
    {
        kod: "ortalama",
        ad: "Ortalama",
        alt: { kadin: 25, erkek: 18 },
        aralik: { kadin: "%25 – 31,9", erkek: "%18 – 24,9" },
        aciklama: "Genel nüfusta sık görülen, kabul edilebilir aralıktasınız.",
    },
    {
        kod: "obez",
        ad: "Obez",
        alt: { kadin: 32, erkek: 25 },
        aralik: { kadin: "%32 ve üzeri", erkek: "%25 ve üzeri" },
        aciklama: "Yağ oranınız obezite aralığında; bu düzeyde sağlık riskleri artar.",
    },
];

/** Upper end of each sex's gauge; the lower end is the essential fat bound. */
export const GOSTERGE_UST: Record<Cinsiyet, number> = { kadin: 45, erkek: 40 };

/** Below this the Navy formula has clearly been fed a measuring mistake. */
export const GERCEKCI_ALT = 2;

export const BOY_SINIRI = { min: 120, max: 230 };
export const KILO_SINIRI = { min: 30, max: 300 };
export const BOYUN_SINIRI = { min: 20, max: 70 };
export const BEL_SINIRI = { min: 40, max: 200 };
export const KALCA_SINIRI = { min: 50, max: 200 };
export const OMUZ_SINIRI = { min: 70, max: 200 };

/** WHO waist-to-hip ratio at which metabolic risk is substantially increased. */
export const BEL_KALCA_RISK: Record<Cinsiyet, number> = { kadin: 0.85, erkek: 0.9 };

/** NICE waist-to-height ratio bands: below 0,5 healthy, from 0,6 high risk. */
export const BEL_BOY_SINIRLARI = { artmis: 0.5, yuksek: 0.6 };

/** The shoulder-to-waist ratio often called ideal (the golden ratio). */
export const IDEAL_OMUZ_BEL = 1.6;

export interface FfmiKategorisi {
    alt: number;
    ad: string;
}

/** Common reading of the normalized FFMI for men; 25 is the drug-free limit Kouri et al. (1995) found. */
export const FFMI_KATEGORILERI: FfmiKategorisi[] = [
    { alt: 0, ad: "Ortalamanın altında" },
    { alt: 18, ad: "Ortalama" },
    { alt: 20, ad: "Atletik" },
    { alt: 22, ad: "Kaslı" },
    { alt: 25, ad: "Çok kaslı" },
];

/** Hodgdon & Beckett (1984) constants, used by the US Department of Defense with inches. */
export const NAVY_KATSAYILARI = {
    erkek: { olcu: 86.01, boy: 70.041, sabit: 36.76 },
    kadin: { olcu: 163.205, boy: 97.684, sabit: -78.387 },
};

const INC = 2.54;

function aralikta(deger: number | undefined, sinir: { min: number; max: number }) {
    return deger !== undefined && deger >= sinir.min && deger <= sinir.max;
}

export const gecerliBoy = (v: number | undefined): v is number => aralikta(v, BOY_SINIRI);
export const gecerliKilo = (v: number | undefined): v is number => aralikta(v, KILO_SINIRI);
export const gecerliBoyun = (v: number | undefined): v is number => aralikta(v, BOYUN_SINIRI);
export const gecerliBel = (v: number | undefined): v is number => aralikta(v, BEL_SINIRI);
export const gecerliKalca = (v: number | undefined): v is number => aralikta(v, KALCA_SINIRI);
export const gecerliOmuz = (v: number | undefined): v is number => aralikta(v, OMUZ_SINIRI);

function yuvarla(deger: number, basamak = 1) {
    const kat = 10 ** basamak;
    return Math.round(deger * kat) / kat;
}

export function kategoriBul(yagOrani: number, cinsiyet: Cinsiyet): YagKategorisi {
    return (
        [...KATEGORILER].reverse().find((k) => yagOrani >= k.alt[cinsiyet]) ?? KATEGORILER[0]
    );
}

/** Upper bound of a category for the given sex, or null for the last one. */
export function kategoriUstu(kod: KategoriKodu, cinsiyet: Cinsiyet): number | null {
    const index = KATEGORILER.findIndex((k) => k.kod === kod);
    const sonraki = KATEGORILER[index + 1];
    return sonraki ? sonraki.alt[cinsiyet] : null;
}

export interface Olculer {
    cinsiyet: Cinsiyet;
    boyCm: number;
    kiloKg: number;
    boyunCm: number;
    belCm: number;
    /** Required for women, optional for men. */
    kalcaCm?: number;
    /** Optional, men only. */
    omuzCm?: number;
}

export interface Oran {
    deger: number;
    durum: DurumKodu;
    ad: string;
}

export interface YagSonucu {
    yagOrani: number;
    kategori: YagKategorisi;
    yagKutlesi: number;
    yagsizKutle: number;
    vki: number;
    /** Fat kg above the top of the "fit" band; 0 inside it, null below it. */
    fitFazlasi: number | null;
    /** The tape measure in inches as fed to the formula: waist − neck, or waist + hip − neck. */
    olcuInc: number;
    boyInc: number;
    /** Marker position on the gauge, 0–100. */
    gostergeKonumu: number;
    belBoy: Oran;
    belKalca: Oran | null;
    omuzBel: number | null;
    ffmi: { deger: number; ad: string } | null;
}

export type Hesaplama =
    | { durum: "tamam"; sonuc: YagSonucu }
    | { durum: "gercekdisi"; yagOrani: number };

/** Raw US Navy body fat %, unrounded. */
export function navyYagOrani(o: Olculer): { yag: number; olcuInc: number; boyInc: number } {
    const k = NAVY_KATSAYILARI[o.cinsiyet];
    const olcuCm =
        o.cinsiyet === "erkek" ? o.belCm - o.boyunCm : o.belCm + (o.kalcaCm ?? 0) - o.boyunCm;
    const olcuInc = olcuCm / INC;
    const boyInc = o.boyCm / INC;
    const yag = k.olcu * Math.log10(olcuInc) - k.boy * Math.log10(boyInc) + k.sabit;
    return { yag, olcuInc, boyInc };
}

/** Weight at which the given body fat % is reached with the current lean mass. */
export function kiloKarsiligi(yagsizKutle: number, yagOrani: number) {
    return yagsizKutle / (1 - yagOrani / 100);
}

function belBoyOrani(belCm: number, boyCm: number): Oran {
    const deger = yuvarla(belCm / boyCm, 2);
    if (deger >= BEL_BOY_SINIRLARI.yuksek) return { deger, durum: "yuksek", ad: "Yüksek risk" };
    if (deger >= BEL_BOY_SINIRLARI.artmis) return { deger, durum: "orta", ad: "Artmış risk" };
    return { deger, durum: "iyi", ad: "Sağlıklı" };
}

function belKalcaOrani(belCm: number, kalcaCm: number, cinsiyet: Cinsiyet): Oran {
    const deger = yuvarla(belCm / kalcaCm, 2);
    return deger >= BEL_KALCA_RISK[cinsiyet]
        ? { deger, durum: "yuksek", ad: "Artmış risk" }
        : { deger, durum: "iyi", ad: "Düşük risk" };
}

export function yagOraniHesapla(o: Olculer): Hesaplama {
    const { yag, olcuInc, boyInc } = navyYagOrani(o);
    // The category, masses and ratios all follow the rounded value, so the figures shown agree.
    const yagOrani = yuvarla(yag);
    if (!Number.isFinite(yagOrani) || yagOrani < GERCEKCI_ALT) {
        return { durum: "gercekdisi", yagOrani };
    }

    const kategori = kategoriBul(yagOrani, o.cinsiyet);
    const yagKutlesi = yuvarla((o.kiloKg * yagOrani) / 100);
    const yagsizKutle = yuvarla(o.kiloKg - yagKutlesi);
    const boyM = o.boyCm / 100;

    const fit = KATEGORILER.find((k) => k.kod === "fit") ?? KATEGORILER[2];
    const fitUst = kategoriUstu("fit", o.cinsiyet) ?? 0;
    let fitFazlasi: number | null = null;
    if (yagOrani >= fitUst) {
        // Measured to the top of the band as shown (e.g. 17,9 %), and at least 0,1 kg,
        // so a result just over the line never reads "0 kg over".
        fitFazlasi = Math.max(0.1, yuvarla(o.kiloKg - kiloKarsiligi(yagsizKutle, fitUst - 0.1)));
    } else if (yagOrani >= fit.alt[o.cinsiyet]) {
        fitFazlasi = 0;
    }

    const altUc = KATEGORILER[0].alt[o.cinsiyet];
    const ustUc = GOSTERGE_UST[o.cinsiyet];
    const konum = ((yagOrani - altUc) / (ustUc - altUc)) * 100;

    let ffmi: YagSonucu["ffmi"] = null;
    if (o.cinsiyet === "erkek") {
        // Normalized to a 1,80 m height so tall and short men compare fairly.
        const deger = yuvarla(yagsizKutle / (boyM * boyM) + 6.1 * (1.8 - boyM));
        const kat = [...FFMI_KATEGORILERI].reverse().find((k) => deger >= k.alt);
        ffmi = { deger, ad: kat?.ad ?? FFMI_KATEGORILERI[0].ad };
    }

    return {
        durum: "tamam",
        sonuc: {
            yagOrani,
            kategori,
            yagKutlesi,
            yagsizKutle,
            vki: yuvarla(o.kiloKg / (boyM * boyM)),
            fitFazlasi,
            olcuInc,
            boyInc,
            gostergeKonumu: Math.min(100, Math.max(0, konum)),
            belBoy: belBoyOrani(o.belCm, o.boyCm),
            belKalca:
                o.kalcaCm !== undefined ? belKalcaOrani(o.belCm, o.kalcaCm, o.cinsiyet) : null,
            omuzBel:
                o.cinsiyet === "erkek" && o.omuzCm !== undefined
                    ? yuvarla(o.omuzCm / o.belCm, 2)
                    : null,
            ffmi,
        },
    };
}
