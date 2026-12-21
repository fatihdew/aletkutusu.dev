export type Cinsiyet = "kadin" | "erkek";
export type FormulKodu = "mifflin" | "harris" | "katch";
export type AktiviteKodu = "hareketsiz" | "hafif" | "orta" | "yuksek" | "cokYuksek";
export type HedefKodu = "ver1" | "ver05" | "ver025" | "koru" | "al025" | "al05";
export type HedefYonu = "ver" | "koru" | "al";

export interface Aktivite {
    kod: AktiviteKodu;
    ad: string;
    aciklama: string;
    /** Multiplier applied to BMR to get the daily total (TDEE). */
    katsayi: number;
}

/** The usual five activity levels used with BMR formulas. */
export const AKTIVITELER: Aktivite[] = [
    {
        kod: "hareketsiz",
        ad: "Hareketsiz",
        aciklama: "Masa başı iş, düzenli egzersiz yok",
        katsayi: 1.2,
    },
    {
        kod: "hafif",
        ad: "Az hareketli",
        aciklama: "Haftada 1–3 gün hafif egzersiz",
        katsayi: 1.375,
    },
    {
        kod: "orta",
        ad: "Orta derecede hareketli",
        aciklama: "Haftada 3–5 gün orta yoğunlukta egzersiz",
        katsayi: 1.55,
    },
    {
        kod: "yuksek",
        ad: "Çok hareketli",
        aciklama: "Haftada 6–7 gün yoğun egzersiz",
        katsayi: 1.725,
    },
    {
        kod: "cokYuksek",
        ad: "Aşırı hareketli",
        aciklama: "Ağır bedensel iş ya da günde iki antrenman",
        katsayi: 1.9,
    },
];

export interface Hedef {
    kod: HedefKodu;
    yon: HedefYonu;
    ad: string;
    /** Planned weight change per week in kg; negative means losing. */
    haftalikKg: number;
}

export const HEDEFLER: Hedef[] = [
    { kod: "ver1", yon: "ver", ad: "Hızlı kilo verme", haftalikKg: -1 },
    { kod: "ver05", yon: "ver", ad: "Kilo verme", haftalikKg: -0.5 },
    { kod: "ver025", yon: "ver", ad: "Yavaş kilo verme", haftalikKg: -0.25 },
    { kod: "koru", yon: "koru", ad: "Kiloyu koruma", haftalikKg: 0 },
    { kod: "al025", yon: "al", ad: "Yavaş kilo alma", haftalikKg: 0.25 },
    { kod: "al05", yon: "al", ad: "Kilo alma", haftalikKg: 0.5 },
];

/** Goal picked when the user switches direction, before choosing a pace. */
export const VARSAYILAN_HEDEF: Record<HedefYonu, HedefKodu> = {
    ver: "ver05",
    koru: "koru",
    al: "al025",
};

export interface Formul {
    kod: FormulKodu;
    ad: string;
    yil: string;
}

export const FORMULLER: Formul[] = [
    { kod: "mifflin", ad: "Mifflin-St Jeor", yil: "1990" },
    { kod: "harris", ad: "Harris-Benedict", yil: "1984 revizyonu" },
    { kod: "katch", ad: "Katch-McArdle", yil: "yağsız kütleye göre" },
];

/** Energy in one kg of body weight change, the usual rule-of-thumb value. */
export const KG_BASINA_KALORI = 7700;

/** Commonly cited lowest daily intake without medical supervision. */
export const ALT_SINIR: Record<Cinsiyet, number> = { kadin: 1200, erkek: 1500 };

/** Share of the daily calories planned from fat. */
export const YAG_ORANI = 0.3;

/** Fibre per 1000 kcal eaten. */
export const LIF_1000_KCAL = 14;

/** Water rule of thumb: 30–35 ml per kg of reference weight. */
export const SU_ML_KG = { alt: 30, ust: 35 };

/** Above this BMI, protein and water use the weight at this BMI instead. */
export const REFERANS_VKI = 25;

export const YAS_SINIRI = { min: 18, max: 100 };
export const BOY_SINIRI = { min: 100, max: 250 };
export const KILO_SINIRI = { min: 30, max: 300 };
export const YAG_SINIRI = { min: 3, max: 60 };

function aralikta(deger: number | undefined, sinir: { min: number; max: number }) {
    return deger !== undefined && deger >= sinir.min && deger <= sinir.max;
}

export function gecerliYas(yas: number | undefined): yas is number {
    return aralikta(yas, YAS_SINIRI);
}

export function gecerliBoy(boy: number | undefined): boy is number {
    return aralikta(boy, BOY_SINIRI);
}

export function gecerliKilo(kilo: number | undefined): kilo is number {
    return aralikta(kilo, KILO_SINIRI);
}

export function gecerliYag(yag: number | undefined): yag is number {
    return aralikta(yag, YAG_SINIRI);
}

export interface Olcumler {
    cinsiyet: Cinsiyet;
    yas: number;
    boyCm: number;
    kiloKg: number;
    /** Body fat percentage, when known. */
    yagYuzdesi?: number;
}

/** Lean body mass in kg. */
export function yagsizKutle(kiloKg: number, yagYuzdesi: number) {
    return kiloKg * (1 - yagYuzdesi / 100);
}

/** Unrounded BMR in kcal/day, or null when the formula lacks an input. */
export function bmrHesapla(formul: FormulKodu, o: Olcumler): number | null {
    const erkek = o.cinsiyet === "erkek";
    if (formul === "mifflin") {
        return 10 * o.kiloKg + 6.25 * o.boyCm - 5 * o.yas + (erkek ? 5 : -161);
    }
    if (formul === "harris") {
        return erkek
            ? 88.362 + 13.397 * o.kiloKg + 4.799 * o.boyCm - 5.677 * o.yas
            : 447.593 + 9.247 * o.kiloKg + 3.098 * o.boyCm - 4.33 * o.yas;
    }
    if (o.yagYuzdesi === undefined) return null;
    return 370 + 21.6 * yagsizKutle(o.kiloKg, o.yagYuzdesi);
}

export function gunlukFark(hedef: Hedef) {
    return Math.round((hedef.haftalikKg * KG_BASINA_KALORI) / 7);
}

/** Protein per kg of reference weight: more when active, more again while losing. */
export function proteinKatsayisi(aktivite: AktiviteKodu, yon: HedefYonu) {
    const temel = aktivite === "hareketsiz" ? 1.2 : 1.6;
    return yon === "ver" ? temel + 0.4 : temel;
}

export interface HedefSatiri {
    hedef: Hedef;
    fark: number;
    kalori: number;
    altSinirinAltinda: boolean;
}

export interface Makrolar {
    proteinG: number;
    yagG: number;
    karbonhidratG: number;
    /** Shares of the daily calories, rounded to whole percent. */
    yuzde: { protein: number; yag: number; karbonhidrat: number };
    proteinKatsayisi: number;
    lifG: number;
    suLitre: { alt: number; ust: number };
}

export interface KaloriSonucu {
    formul: FormulKodu;
    bmr: number;
    katsayi: number;
    tdee: number;
    hedef: Hedef;
    fark: number;
    kalori: number;
    altSinir: number;
    altSinirinAltinda: boolean;
    bmrAltinda: boolean;
    hedefler: HedefSatiri[];
    /** BMR by every formula, null where an input is missing. */
    karsilastirma: Record<FormulKodu, number | null>;
    yagsizKutle: number | null;
    /** Weight used for protein and water. */
    referansKilo: number;
    /** Calories the macros are planned for: the target, but never below the safe minimum. */
    makroKalori: number;
    makrolar: Makrolar;
}

function makroHesapla(
    kalori: number,
    referansKilo: number,
    katsayi: number
): Makrolar {
    const proteinG = Math.round(referansKilo * katsayi);
    const yagG = Math.round((kalori * YAG_ORANI) / 9);
    const karbonhidratG = Math.max(0, Math.round((kalori - proteinG * 4 - yagG * 9) / 4));
    const toplam = proteinG * 4 + yagG * 9 + karbonhidratG * 4;

    return {
        proteinG,
        yagG,
        karbonhidratG,
        yuzde: {
            protein: Math.round(((proteinG * 4) / toplam) * 100),
            yag: Math.round(((yagG * 9) / toplam) * 100),
            karbonhidrat: Math.round(((karbonhidratG * 4) / toplam) * 100),
        },
        proteinKatsayisi: katsayi,
        lifG: Math.round((kalori / 1000) * LIF_1000_KCAL),
        suLitre: {
            alt: Math.round((referansKilo * SU_ML_KG.alt) / 100) / 10,
            ust: Math.round((referansKilo * SU_ML_KG.ust) / 100) / 10,
        },
    };
}

export function kaloriHesapla(
    o: Olcumler,
    secilenFormul: FormulKodu,
    aktiviteKodu: AktiviteKodu,
    hedefKodu: HedefKodu
): KaloriSonucu {
    const karsilastirma = {
        mifflin: bmrHesapla("mifflin", o),
        harris: bmrHesapla("harris", o),
        katch: bmrHesapla("katch", o),
    };
    // Katch-McArdle needs body fat; without it the default formula is used.
    const formul = karsilastirma[secilenFormul] === null ? "mifflin" : secilenFormul;
    const aktivite = AKTIVITELER.find((a) => a.kod === aktiviteKodu) ?? AKTIVITELER[0];
    const hedef = HEDEFLER.find((h) => h.kod === hedefKodu) ?? HEDEFLER[3];

    // Each step works on the rounded figure shown before it, so the on-page sums add up.
    const bmr = Math.round(karsilastirma[formul] ?? 0);
    const tdee = Math.round(bmr * aktivite.katsayi);
    const altSinir = ALT_SINIR[o.cinsiyet];

    const hedefler = HEDEFLER.map((h) => {
        const fark = gunlukFark(h);
        // Only reachable with extreme inputs; the row is flagged as too low anyway.
        const kalori = Math.max(0, tdee + fark);
        return { hedef: h, fark, kalori, altSinirinAltinda: kalori < altSinir };
    });
    const secili = hedefler.find((satir) => satir.hedef.kod === hedef.kod) ?? hedefler[3];

    const boyM = o.boyCm / 100;
    const referansKilo =
        Math.round(Math.min(o.kiloKg, REFERANS_VKI * boyM * boyM) * 10) / 10;
    const yuvarla = (deger: number | null) => (deger === null ? null : Math.round(deger));
    const makroKalori = Math.max(secili.kalori, altSinir);

    return {
        formul,
        bmr,
        katsayi: aktivite.katsayi,
        tdee,
        hedef,
        fark: secili.fark,
        kalori: secili.kalori,
        altSinir,
        altSinirinAltinda: secili.altSinirinAltinda,
        bmrAltinda: secili.kalori < bmr,
        hedefler,
        karsilastirma: {
            mifflin: yuvarla(karsilastirma.mifflin),
            harris: yuvarla(karsilastirma.harris),
            katch: yuvarla(karsilastirma.katch),
        },
        yagsizKutle:
            o.yagYuzdesi === undefined
                ? null
                : Math.round(yagsizKutle(o.kiloKg, o.yagYuzdesi) * 10) / 10,
        referansKilo,
        makroKalori,
        makrolar: makroHesapla(
            makroKalori,
            referansKilo,
            proteinKatsayisi(aktivite.kod, hedef.yon)
        ),
    };
}
