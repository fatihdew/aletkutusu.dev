export type Oran = "3:4" | "4:5" | "1:1" | "serbest";
export type CiktiBoyutu = "1080" | "orijinal";
export type DosyaTuru = "jpg" | "png";

export interface Boyut {
    w: number;
    h: number;
}

export interface IzgaraAyarlari {
    sutun: number;
    satir: number;
    oran: Oran;
    /** Izgaranın, görsele sığan en büyük hâline oranı (0,1–1). */
    olcek: number;
    /** Izgaranın görseldeki boş alanda yatay ve dikey konumu (0 = sol/üst, 1 = sağ/alt). */
    px: number;
    py: number;
}

export interface Parca {
    satir: number;
    sutun: number;
    x: number;
    y: number;
    /** Paylaşım sırası: 1 ilk paylaşılacak parçadır (sağ alt). */
    sira: number;
}

export interface Izgara {
    sutun: number;
    satir: number;
    /** Bir parçanın görsel pikseli cinsinden ölçüleri. */
    pw: number;
    ph: number;
    /** Tüm ızgaranın ölçüleri ve sol üst köşesi. */
    gw: number;
    gh: number;
    x: number;
    y: number;
    toplam: number;
    parcalar: Parca[];
    /** Görselin ızgaraya giren oranı (0–1). */
    kullanim: number;
}

export const ORANLAR: Record<Exclude<Oran, "serbest">, [number, number]> = {
    "3:4": [3, 4],
    "4:5": [4, 5],
    "1:1": [1, 1],
};

export const EN_KUCUK_OLCEK = 0.1;
export const EN_COK_BOLME = 10;

export const sinirla = (deger: number, enAz: number, enCok: number) =>
    Math.max(enAz, Math.min(enCok, deger));

export const varsayilanYerlesim = (): Pick<IzgaraAyarlari, "oran" | "olcek" | "px" | "py"> => ({
    oran: "3:4",
    olcek: 1,
    px: 0.5,
    py: 0.5,
});

export function izgaraHesapla(gorsel: Boyut, ayarlar: IzgaraAyarlari): Izgara {
    let pw: number;
    let ph: number;
    if (ayarlar.oran === "serbest") {
        pw = Math.floor((gorsel.w * ayarlar.olcek) / ayarlar.sutun + 1e-6);
        ph = Math.floor((gorsel.h * ayarlar.olcek) / ayarlar.satir + 1e-6);
    } else {
        const [en, boy] = ORANLAR[ayarlar.oran];
        const birim = Math.floor(
            Math.min(gorsel.w / (ayarlar.sutun * en), gorsel.h / (ayarlar.satir * boy)) *
                ayarlar.olcek +
                1e-6
        );
        pw = birim * en;
        ph = birim * boy;
    }

    const gw = pw * ayarlar.sutun;
    const gh = ph * ayarlar.satir;
    const x = Math.round((gorsel.w - gw) * ayarlar.px);
    const y = Math.round((gorsel.h - gh) * ayarlar.py);
    const toplam = ayarlar.sutun * ayarlar.satir;
    const parcalar: Parca[] = [];
    for (let satir = 0; satir < ayarlar.satir; satir++) {
        for (let sutun = 0; sutun < ayarlar.sutun; sutun++) {
            parcalar.push({
                satir,
                sutun,
                x: x + sutun * pw,
                y: y + satir * ph,
                // Instagram en yeni postu sol üste koyar; sağ alttaki parça ilk paylaşılır.
                sira: toplam - (satir * ayarlar.sutun + sutun),
            });
        }
    }

    return {
        sutun: ayarlar.sutun,
        satir: ayarlar.satir,
        pw,
        ph,
        gw,
        gh,
        x,
        y,
        toplam,
        parcalar,
        kullanim: (gw * gh) / (gorsel.w * gorsel.h),
    };
}

export const gecerli = (izgara: Izgara) => izgara.pw >= 1 && izgara.ph >= 1;

/** Ölçek %100 iken ızgaranın görsel pikseli cinsinden ölçüleri. */
export function tamBoyut(gorsel: Boyut, ayarlar: IzgaraAyarlari): Boyut {
    if (ayarlar.oran === "serbest") return { w: gorsel.w, h: gorsel.h };
    const [en, boy] = ORANLAR[ayarlar.oran];
    const birim = Math.min(gorsel.w / (ayarlar.sutun * en), gorsel.h / (ayarlar.satir * boy));
    return { w: birim * en * ayarlar.sutun, h: birim * boy * ayarlar.satir };
}

/** Izgaranın sol üst köşesini verilen noktaya taşır (görselin dışına taşmadan). */
export function konumla(gorsel: Boyut, ayarlar: IzgaraAyarlari, x: number, y: number): IzgaraAyarlari {
    const izgara = izgaraHesapla(gorsel, ayarlar);
    const bosX = gorsel.w - izgara.gw;
    const bosY = gorsel.h - izgara.gh;
    return {
        ...ayarlar,
        px: bosX > 0 ? sinirla(x / bosX, 0, 1) : 0.5,
        py: bosY > 0 ? sinirla(y / bosY, 0, 1) : 0.5,
    };
}

/** Izgarayı merkezi yerinde kalacak şekilde yeniden boyutlandırır. */
export function olcekle(gorsel: Boyut, ayarlar: IzgaraAyarlari, olcek: number): IzgaraAyarlari {
    const once = izgaraHesapla(gorsel, ayarlar);
    const merkezX = once.x + once.gw / 2;
    const merkezY = once.y + once.gh / 2;
    const yeni = { ...ayarlar, olcek: sinirla(olcek, EN_KUCUK_OLCEK, 1) };
    const sonra = izgaraHesapla(gorsel, yeni);
    return konumla(gorsel, yeni, merkezX - sonra.gw / 2, merkezY - sonra.gh / 2);
}

export interface KoseTutmasi {
    /** Tutulan köşeden ızgaranın içine doğru yön (1 veya -1). */
    yonX: number;
    yonY: number;
    /** Sabit kalan karşı köşe. */
    sabitX: number;
    sabitY: number;
    /** Tutma noktası ile köşe arasındaki fark (görsel pikseli). */
    farkX: number;
    farkY: number;
}

/** Bir köşeden sürüklenen ızgarayı, karşı köşesi sabit kalacak şekilde boyutlandırır. */
export function koseyleBoyutla(
    gorsel: Boyut,
    ayarlar: IzgaraAyarlari,
    tutma: KoseTutmasi,
    nokta: { x: number; y: number }
): IzgaraAyarlari {
    const { yonX, yonY, sabitX, sabitY, farkX, farkY } = tutma;
    const tam = tamBoyut(gorsel, ayarlar);
    const istenenW = (sabitX - (nokta.x + farkX)) * yonX;
    const istenenH = (sabitY - (nokta.y + farkY)) * yonY;
    const enCok = Math.min(
        1,
        (yonX > 0 ? sabitX : gorsel.w - sabitX) / tam.w,
        (yonY > 0 ? sabitY : gorsel.h - sabitY) / tam.h
    );
    const olcek = Math.min(Math.max(istenenW / tam.w, istenenH / tam.h, EN_KUCUK_OLCEK), enCok);
    const yeni = { ...ayarlar, olcek };
    const izgara = izgaraHesapla(gorsel, yeni);
    return konumla(
        gorsel,
        yeni,
        yonX > 0 ? sabitX - izgara.gw : sabitX,
        yonY > 0 ? sabitY - izgara.gh : sabitY
    );
}

/** Her parçanın dosya ölçüleri; en boy oranı her zaman korunur. */
export function ciktiBoyutuHesapla(izgara: Izgara, oran: Oran, cikti: CiktiBoyutu): Boyut {
    if (cikti === "orijinal") return { w: izgara.pw, h: izgara.ph };
    const w = 1080;
    let h: number;
    if (oran === "serbest") {
        h = (w * izgara.ph) / izgara.pw;
    } else {
        const [en, boy] = ORANLAR[oran];
        h = (w * boy) / en;
    }
    // Aşırı uzun serbest parçalar için üst sınır.
    const kucultme = Math.min(1, 4320 / h);
    return { w: Math.max(1, Math.round(w * kucultme)), h: Math.max(1, Math.round(h * kucultme)) };
}

export const yuzde = (oran: number) => (oran > 0.9995 ? 100 : Math.min(99, Math.round(oran * 100)));

/** "%56'sı", "%40'ı" gibi yüzde ifadelerinin iyelik eki. */
export function yuzdeEki(sayi: number): string {
    if (sayi === 100) return "ü";
    const birler = ["", "i", "si", "ü", "ü", "i", "sı", "si", "i", "u"];
    const onlar = ["", "u", "si", "u", "ı", "si", "ı", "i", "i", "ı"];
    return sayi % 10 ? birler[sayi % 10] : onlar[Math.floor(sayi / 10)] || "ı";
}

export const yuzdeMetni = (oran: number) => {
    const deger = yuzde(oran);
    return `%${deger}'${yuzdeEki(deger)}`;
};

/** Kesim çizgilerinin görseldeki konumları. */
export function kesimMetni(gorsel: Boyut, ayarlar: IzgaraAyarlari, izgara: Izgara): string {
    const liste = (adet: number, baslangic: number, adim: number) =>
        Array.from({ length: adet - 1 }, (_, i) => `${baslangic + (i + 1) * adim} px`).join(", ");
    const parcalar: string[] = [];
    if (ayarlar.sutun > 1) parcalar.push(`Dikey kesim: x = ${liste(ayarlar.sutun, izgara.x, izgara.pw)}`);
    if (ayarlar.satir > 1) parcalar.push(`Yatay kesim: y = ${liste(ayarlar.satir, izgara.y, izgara.ph)}`);
    if (izgara.gw < gorsel.w || izgara.gh < gorsel.h) {
        parcalar.push(
            `Kullanılan alan: x ${izgara.x}–${izgara.x + izgara.gw}, y ${izgara.y}–${izgara.y + izgara.gh}`
        );
    }
    return parcalar.join("  ·  ");
}

export interface Uyari {
    tur: "iyi" | "uyari";
    metin: string;
}

export function uyarilariHesapla(
    ayarlar: IzgaraAyarlari,
    izgara: Izgara,
    cikti: CiktiBoyutu
): Uyari[] {
    const uyarilar: Uyari[] = [];
    const sutunUygun = ayarlar.sutun === 3;
    const oranUygun = Math.abs(izgara.pw / izgara.ph - 0.75) <= 0.004;

    if (!sutunUygun) {
        uyarilar.push({
            tur: "uyari",
            metin: `Instagram profil ızgarası 3 sütunludur. ${ayarlar.sutun} sütunlu bölme profilde bütün görünmez; sütunu 3 yapın.`,
        });
    }
    if (!oranUygun) {
        uyarilar.push({
            tur: "uyari",
            metin: "Parçalar 3:4 değil. Profil her birini ortadan kırpar, birleşim yerleri tutmaz. Bütün görünüm için 3:4 seçin.",
        });
    }
    if (izgara.pw < 1080) {
        uyarilar.push({
            tur: "uyari",
            metin:
                cikti === "1080"
                    ? `Seçtiğiniz alan parça başına ${izgara.pw} px genişlikte. Büyütüleceği için yumuşak görünebilir.`
                    : `Parçalar ${izgara.pw} px genişlikte. 1080 px altı telefonda yumuşak görünebilir.`,
        });
    }
    if (sutunUygun && oranUygun) {
        uyarilar.unshift({ tur: "iyi", metin: "Bu ayarla görsel profilinizde tek parça görünür." });
    }
    return uyarilar;
}
