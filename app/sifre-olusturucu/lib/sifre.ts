export type KarakterTuru = "buyuk" | "kucuk" | "rakam" | "sembol";

export interface SifreAyarlari {
    uzunluk: number;
    turler: Record<KarakterTuru, boolean>;
    benzerleriCikar: boolean;
}

export const EN_KISA_UZUNLUK = 4;
export const EN_UZUN_UZUNLUK = 128;

export const VARSAYILAN_AYARLAR: SifreAyarlari = {
    uzunluk: 16,
    turler: { buyuk: true, kucuk: true, rakam: true, sembol: true },
    benzerleriCikar: false,
};

export const KARAKTER_TURLERI: KarakterTuru[] = ["buyuk", "kucuk", "rakam", "sembol"];

// Only ASCII characters: many sites and keyboards cannot handle ç, ğ, ı, ö, ş, ü.
// Quotes, backslash and space are left out because forms often reject them.
const KARAKTERLER: Record<KarakterTuru, string> = {
    buyuk: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    kucuk: "abcdefghijklmnopqrstuvwxyz",
    rakam: "0123456789",
    sembol: "!@#$%^&*()-_=+[]{};:,.?/~",
};

/** Characters that are easy to confuse when a password is read or typed by hand. */
const BENZER_KARAKTERLER = "0Oo1lI";

function kumeyiHazirla(tur: KarakterTuru, benzerleriCikar: boolean): string {
    const karakterler = KARAKTERLER[tur];
    if (!benzerleriCikar) return karakterler;
    return [...karakterler].filter((k) => !BENZER_KARAKTERLER.includes(k)).join("");
}

function seciliKumeler(ayarlar: SifreAyarlari): string[] {
    return KARAKTER_TURLERI.filter((tur) => ayarlar.turler[tur]).map((tur) =>
        kumeyiHazirla(tur, ayarlar.benzerleriCikar)
    );
}

/**
 * Uniform random integer in [0, ust) from the Web Crypto API. Values above the
 * largest multiple of `ust` are rejected so that no index is more likely than another.
 */
function rastgeleIndeks(ust: number): number {
    const sinir = Math.floor(0x1_0000_0000 / ust) * ust;
    const tampon = new Uint32Array(1);
    let deger: number;
    do {
        crypto.getRandomValues(tampon);
        deger = tampon[0];
    } while (deger >= sinir);
    return deger % ust;
}

function rastgeleKarakter(kume: string): string {
    return kume[rastgeleIndeks(kume.length)];
}

export function sifreOlustur(ayarlar: SifreAyarlari): string {
    const kumeler = seciliKumeler(ayarlar);
    if (kumeler.length === 0) return "";

    const havuz = kumeler.join("");
    // One character from every selected type first, so each type is guaranteed to appear.
    const karakterler = kumeler
        .slice(0, ayarlar.uzunluk)
        .map((kume) => rastgeleKarakter(kume));
    while (karakterler.length < ayarlar.uzunluk) {
        karakterler.push(rastgeleKarakter(havuz));
    }

    // Fisher–Yates shuffle so the guaranteed characters do not sit at the start.
    for (let i = karakterler.length - 1; i > 0; i--) {
        const j = rastgeleIndeks(i + 1);
        [karakterler[i], karakterler[j]] = [karakterler[j], karakterler[i]];
    }

    return karakterler.join("");
}

export function karakterTuru(karakter: string): KarakterTuru {
    if (/[A-Z]/.test(karakter)) return "buyuk";
    if (/[a-z]/.test(karakter)) return "kucuk";
    if (/[0-9]/.test(karakter)) return "rakam";
    return "sembol";
}

export type GucSeviyesi = {
    seviye: 1 | 2 | 3 | 4;
    etiket: "Zayıf" | "Orta" | "Güçlü" | "Çok güçlü";
};

export interface GucAnalizi extends GucSeviyesi {
    entropi: number;
    kirilmaSuresi: string;
}

/** Guesses per second assumed for an offline attack on a fast hash with GPUs. */
export const SANIYEDE_DENEME = 1e10;

function gucSeviyesi(entropi: number): GucSeviyesi {
    if (entropi < 50) return { seviye: 1, etiket: "Zayıf" };
    if (entropi < 70) return { seviye: 2, etiket: "Orta" };
    if (entropi < 100) return { seviye: 3, etiket: "Güçlü" };
    return { seviye: 4, etiket: "Çok güçlü" };
}

const SAYI = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });

function sureyiYaz(saniye: number): string {
    const dakika = 60;
    const saat = 60 * dakika;
    const gun = 24 * saat;
    const yil = 365.25 * gun;

    if (saniye < 1) return "Anında";
    if (saniye < dakika) return `${SAYI.format(saniye)} saniye`;
    if (saniye < saat) return `${SAYI.format(saniye / dakika)} dakika`;
    if (saniye < gun) return `${SAYI.format(saniye / saat)} saat`;
    if (saniye < yil) return `${SAYI.format(saniye / gun)} gün`;

    const yillar = saniye / yil;
    if (yillar < 1e6) return `${SAYI.format(yillar)} yıl`;
    if (yillar < 1e9) return `${SAYI.format(yillar / 1e6)} milyon yıl`;
    if (yillar < 1e12) return `${SAYI.format(yillar / 1e9)} milyar yıl`;
    return "Trilyonlarca yıl";
}

/**
 * Strength of a randomly generated password: entropy is length × log2(pool size).
 * On average an attacker has to try half of all combinations.
 */
export function gucuHesapla(ayarlar: SifreAyarlari): GucAnalizi {
    const havuzBoyutu = seciliKumeler(ayarlar).join("").length;
    const entropi = havuzBoyutu > 1 ? ayarlar.uzunluk * Math.log2(havuzBoyutu) : 0;
    const ortalamaSaniye = Math.pow(2, entropi - 1) / SANIYEDE_DENEME;

    return {
        ...gucSeviyesi(entropi),
        entropi,
        kirilmaSuresi: sureyiYaz(ortalamaSaniye),
    };
}
