export type KategoriKodu =
    | "uzunluk"
    | "agirlik"
    | "sicaklik"
    | "alan"
    | "hacim"
    | "hiz"
    | "zaman"
    | "veri"
    | "basinc"
    | "enerji";

export interface Birim {
    kod: string;
    ad: string;
    sembol: string;
    /** How many base units one of this unit is. Unused for temperature. */
    carpan: number;
    /** For units that are not a plain multiple of the base (temperature). */
    tabana?: (deger: number) => number;
    tabandan?: (deger: number) => number;
}

export interface Kategori {
    kod: KategoriKodu;
    ad: string;
    birimler: Birim[];
    varsayilan: [kaynak: string, hedef: string];
    not?: string;
}

const birim = (kod: string, ad: string, sembol: string, carpan: number): Birim => ({
    kod,
    ad,
    sembol,
    carpan,
});

// Factors use the exact international definitions (e.g. 1 in = 0.0254 m, 1 lb = 0.45359237 kg).
export const KATEGORILER: Kategori[] = [
    {
        kod: "uzunluk",
        ad: "Uzunluk",
        varsayilan: ["km", "mi"],
        birimler: [
            birim("mm", "Milimetre", "mm", 0.001),
            birim("cm", "Santimetre", "cm", 0.01),
            birim("m", "Metre", "m", 1),
            birim("km", "Kilometre", "km", 1000),
            birim("in", "İnç", "in", 0.0254),
            birim("ft", "Fit", "ft", 0.3048),
            birim("yd", "Yarda", "yd", 0.9144),
            birim("mi", "Mil", "mi", 1609.344),
            birim("nmi", "Deniz mili", "nmi", 1852),
        ],
    },
    {
        kod: "agirlik",
        ad: "Ağırlık",
        varsayilan: ["kg", "lb"],
        birimler: [
            birim("mg", "Miligram", "mg", 0.000001),
            birim("g", "Gram", "g", 0.001),
            birim("kg", "Kilogram", "kg", 1),
            birim("t", "Ton", "t", 1000),
            birim("oz", "Ons", "oz", 0.028349523125),
            birim("lb", "Libre", "lb", 0.45359237),
            birim("st", "Stone", "st", 6.35029318),
        ],
    },
    {
        kod: "sicaklik",
        ad: "Sıcaklık",
        varsayilan: ["c", "f"],
        not: "Sıcaklık birimleri yalnızca çarpanla değil, farklı sıfır noktalarıyla da ayrılır. Mutlak sıfır 0 K, yani −273,15\u00A0°C'dir.",
        birimler: [
            { ...birim("c", "Santigrat", "°C", 1), tabana: (c) => c, tabandan: (c) => c },
            {
                ...birim("f", "Fahrenhayt", "°F", 1),
                tabana: (f) => ((f - 32) * 5) / 9,
                tabandan: (c) => (c * 9) / 5 + 32,
            },
            {
                ...birim("k", "Kelvin", "K", 1),
                tabana: (k) => k - 273.15,
                tabandan: (c) => c + 273.15,
            },
        ],
    },
    {
        kod: "alan",
        ad: "Alan",
        varsayilan: ["donum", "m2"],
        not: "Dönüm, Türkiye'de resmî olarak 1.000 m²'ye (1 dekar) eşittir.",
        birimler: [
            birim("cm2", "Santimetrekare", "cm²", 0.0001),
            birim("m2", "Metrekare", "m²", 1),
            birim("donum", "Dönüm", "dönüm", 1000),
            birim("ha", "Hektar", "ha", 10000),
            birim("km2", "Kilometrekare", "km²", 1000000),
            birim("ft2", "Fitkare", "ft²", 0.09290304),
            birim("ac", "Akre", "ac", 4046.8564224),
        ],
    },
    {
        kod: "hacim",
        ad: "Hacim",
        varsayilan: ["l", "galus"],
        birimler: [
            birim("ml", "Mililitre", "mL", 0.001),
            birim("cl", "Santilitre", "cL", 0.01),
            birim("l", "Litre", "L", 1),
            birim("cm3", "Santimetreküp", "cm³", 0.001),
            birim("m3", "Metreküp", "m³", 1000),
            birim("galus", "ABD galonu", "US gal", 3.785411784),
            birim("galuk", "İngiliz galonu", "UK gal", 4.54609),
            birim("floz", "ABD sıvı onsu", "US fl oz", 0.0295735295625),
        ],
    },
    {
        kod: "hiz",
        ad: "Hız",
        varsayilan: ["kmh", "mph"],
        birimler: [
            birim("ms", "Metre/saniye", "m/s", 1),
            birim("kmh", "Kilometre/saat", "km/sa", 1000 / 3600),
            birim("mph", "Mil/saat", "mph", 0.44704),
            birim("kn", "Knot", "kn", 1852 / 3600),
            birim("fts", "Fit/saniye", "ft/s", 0.3048),
        ],
    },
    {
        kod: "zaman",
        ad: "Zaman",
        varsayilan: ["sa", "dk"],
        not: "Ay ve yıl, Gregoryen takvimin ortalama uzunluklarıyla (30,436875 ve 365,2425 gün) hesaplanır.",
        birimler: [
            birim("msn", "Milisaniye", "ms", 0.001),
            birim("sn", "Saniye", "sn", 1),
            birim("dk", "Dakika", "dk", 60),
            birim("sa", "Saat", "sa", 3600),
            birim("gun", "Gün", "gün", 86400),
            birim("hafta", "Hafta", "hafta", 604800),
            birim("ay", "Ay", "ay", 2629746),
            birim("yil", "Yıl", "yıl", 31556952),
        ],
    },
    {
        kod: "veri",
        ad: "Veri",
        varsayilan: ["gb", "mb"],
        not: "KB, MB, GB ve TB 1.000'in katlarıdır. KiB, MiB, GiB ve TiB ise 1.024'ün katlarıdır; Windows disk boyutlarını bu birimlerle hesaplar ama \"GB\" diye gösterir.",
        birimler: [
            birim("bit", "Bit", "bit", 0.125),
            birim("b", "Bayt", "B", 1),
            birim("kb", "Kilobayt", "KB", 1e3),
            birim("mb", "Megabayt", "MB", 1e6),
            birim("gb", "Gigabayt", "GB", 1e9),
            birim("tb", "Terabayt", "TB", 1e12),
            birim("kib", "Kibibayt", "KiB", 1024),
            birim("mib", "Mebibayt", "MiB", 1024 ** 2),
            birim("gib", "Gibibayt", "GiB", 1024 ** 3),
            birim("tib", "Tebibayt", "TiB", 1024 ** 4),
        ],
    },
    {
        kod: "basinc",
        ad: "Basınç",
        varsayilan: ["bar", "psi"],
        birimler: [
            birim("pa", "Paskal", "Pa", 1),
            birim("kpa", "Kilopaskal", "kPa", 1000),
            birim("bar", "Bar", "bar", 100000),
            birim("psi", "PSI", "psi", 6894.757293168),
            birim("atm", "Atmosfer", "atm", 101325),
            // Torr definition (1 atm = 760 mmHg exactly); it differs from the
            // conventional mmHg (133.322387415 Pa) by less than 1 part in 10 million.
            birim("mmhg", "Milimetre cıva", "mmHg", 101325 / 760),
        ],
    },
    {
        kod: "enerji",
        ad: "Enerji",
        varsayilan: ["kcal", "kj"],
        not: "Besin etiketlerindeki \"kalori\" aslında kilokaloridir (kcal). 1 kcal = 4,184 kJ.",
        birimler: [
            birim("j", "Jul", "J", 1),
            birim("kj", "Kilojul", "kJ", 1000),
            birim("cal", "Kalori", "cal", 4.184),
            birim("kcal", "Kilokalori", "kcal", 4184),
            birim("wh", "Vatsaat", "Wh", 3600),
            birim("kwh", "Kilovatsaat", "kWh", 3600000),
        ],
    },
];

export function kategoriBul(kod: KategoriKodu): Kategori {
    return KATEGORILER.find((k) => k.kod === kod) ?? KATEGORILER[0];
}

export function birimBul(kategori: Kategori, kod: string): Birim {
    return kategori.birimler.find((b) => b.kod === kod) ?? kategori.birimler[0];
}

/** True when the symbol only repeats the name ("Bar" / "bar"), so it need not be shown twice. */
export function sembolAdla(b: Birim): boolean {
    return b.ad.toLocaleLowerCase("tr") === b.sembol.toLocaleLowerCase("tr");
}

export function birimEtiketi(b: Birim): string {
    return sembolAdla(b) ? b.ad : `${b.ad} (${b.sembol})`;
}

export function donustur(deger: number, kaynak: Birim, hedef: Birim): number {
    const taban = kaynak.tabana ? kaynak.tabana(deger) : deger * kaynak.carpan;
    return hedef.tabandan ? hedef.tabandan(taban) : taban / hedef.carpan;
}

/** True when a temperature is colder than absolute zero, which cannot exist. */
export function mutlakSifirinAltinda(deger: number, kaynak: Birim): boolean {
    if (!kaynak.tabana) return false;
    return kaynak.tabana(deger) < -273.15 - 1e-9;
}

/**
 * Reads "1234,5", "1.234,5", "1234.5" and "-40". A comma is always the decimal
 * separator; when both appear, dots are taken as Turkish thousands separators.
 */
export function sayiyiCoz(metin: string): number | null {
    let temiz = metin.trim().replace(/\s/g, "").replace(/−/g, "-");
    if (temiz === "") return null;
    if (temiz.includes(",")) temiz = temiz.replace(/\./g, "").replace(",", ".");
    if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(temiz)) return null;
    const sayi = Number(temiz);
    return Number.isFinite(sayi) ? sayi : null;
}

const NORMAL = new Intl.NumberFormat("tr-TR", { maximumSignificantDigits: 10 });
const BILIMSEL = new Intl.NumberFormat("tr-TR", {
    notation: "scientific",
    maximumSignificantDigits: 8,
});

const UST_SIMGE: Record<string, string> = {
    "-": "⁻",
    "0": "⁰",
    "1": "¹",
    "2": "²",
    "3": "³",
    "4": "⁴",
    "5": "⁵",
    "6": "⁶",
    "7": "⁷",
    "8": "⁸",
    "9": "⁹",
};

/** 5,4 × 10⁻⁷ instead of Intl's "5,4E-7". */
function bilimselYaz(sayi: number): string {
    let katsayi = "";
    let us = "";
    for (const parca of BILIMSEL.formatToParts(sayi)) {
        if (parca.type === "exponentMinusSign") us += "-";
        else if (parca.type === "exponentInteger") us += parca.value;
        else if (parca.type !== "exponentSeparator") katsayi += parca.value;
    }
    return `${katsayi} × 10${[...us].map((c) => UST_SIMGE[c] ?? c).join("")}`;
}

/** Turkish number format; very large or very small values switch to scientific notation. */
export function sayiyiYaz(sayi: number): string {
    if (!Number.isFinite(sayi)) return "—";
    const mutlak = Math.abs(sayi);
    if (mutlak !== 0 && (mutlak >= 1e15 || mutlak < 1e-6)) return bilimselYaz(sayi);
    // Rounding away float noise (2.5399999999999996 → 2,54) also turns -0 into "-0".
    const yazi = NORMAL.format(sayi);
    return yazi === "-0" ? "0" : yazi;
}
