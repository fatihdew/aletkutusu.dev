export type KategoriKodu = "zayif" | "normal" | "fazla" | "obez1" | "obez2" | "obez3";

export interface VkiKategorisi {
    kod: KategoriKodu;
    ad: string;
    /** Lower bound, inclusive. */
    alt: number;
    /** Upper bound, exclusive; null for the last category. */
    ust: number | null;
    aralik: string;
    aciklama: string;
}

/** WHO adult BMI classification, with the Turkish Ministry of Health names. */
export const KATEGORILER: VkiKategorisi[] = [
    {
        kod: "zayif",
        ad: "Zayıf",
        alt: 0,
        ust: 18.5,
        aralik: "18,5'in altı",
        aciklama: "Kilonuz boyunuza göre normal aralığın altında.",
    },
    {
        kod: "normal",
        ad: "Normal kilolu",
        alt: 18.5,
        ust: 25,
        aralik: "18,5 – 24,9",
        aciklama: "Kilonuz boyunuza göre normal aralıkta.",
    },
    {
        kod: "fazla",
        ad: "Fazla kilolu",
        alt: 25,
        ust: 30,
        aralik: "25 – 29,9",
        aciklama: "Kilonuz boyunuza göre normal aralığın üzerinde.",
    },
    {
        kod: "obez1",
        ad: "1. derece obez",
        alt: 30,
        ust: 35,
        aralik: "30 – 34,9",
        aciklama: "Sonucunuz obezite aralığında (1. derece).",
    },
    {
        kod: "obez2",
        ad: "2. derece obez",
        alt: 35,
        ust: 40,
        aralik: "35 – 39,9",
        aciklama: "Sonucunuz obezite aralığında (2. derece).",
    },
    {
        kod: "obez3",
        ad: "3. derece obez",
        alt: 40,
        ust: null,
        aralik: "40 ve üzeri",
        aciklama: "Sonucunuz obezite aralığında (3. derece, morbid obezite).",
    },
];

export const NORMAL_ALT = 18.5;
export const NORMAL_UST = 24.9;

export const BOY_SINIRI = { min: 100, max: 250 };
export const KILO_SINIRI = { min: 20, max: 350 };

/** The gauge runs from 15 to 45; values outside are pinned to its ends. */
export const GOSTERGE = { min: 15, max: 45 };

export interface VkiSonucu {
    vki: number;
    kategori: VkiKategorisi;
    normalKilo: { alt: number; ust: number };
    /** Positive: kg above the normal range; negative: kg below it; 0: inside it. */
    normaleFark: number;
    /** Marker position on the gauge, 0–100. */
    gostergeKonumu: number;
}

export function gecerliBoy(boy: number | undefined): boy is number {
    return boy !== undefined && boy >= BOY_SINIRI.min && boy <= BOY_SINIRI.max;
}

export function gecerliKilo(kilo: number | undefined): kilo is number {
    return kilo !== undefined && kilo >= KILO_SINIRI.min && kilo <= KILO_SINIRI.max;
}

export function vkiHesapla(boyCm: number, kiloKg: number): VkiSonucu {
    const boyM = boyCm / 100;
    const boyKare = boyM * boyM;
    // The category follows the rounded value, so "24,96" shown as "25,0" is not called normal.
    const vki = Math.round((kiloKg / boyKare) * 10) / 10;
    const kategori =
        [...KATEGORILER].reverse().find((k) => vki >= k.alt) ?? KATEGORILER[0];

    const normalKilo = {
        alt: Math.round(NORMAL_ALT * boyKare * 10) / 10,
        ust: Math.round(NORMAL_UST * boyKare * 10) / 10,
    };
    // Tied to the category so the two never disagree at the range edges.
    let normaleFark = 0;
    if (kategori.kod === "zayif") normaleFark = -Math.max(0.1, normalKilo.alt - kiloKg);
    else if (kategori.kod !== "normal") normaleFark = Math.max(0.1, kiloKg - normalKilo.ust);

    const konum = ((vki - GOSTERGE.min) / (GOSTERGE.max - GOSTERGE.min)) * 100;

    return {
        vki,
        kategori,
        normalKilo,
        normaleFark: Math.round(normaleFark * 10) / 10,
        gostergeKonumu: Math.min(100, Math.max(0, konum)),
    };
}
