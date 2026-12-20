import { PDFDocument, type PDFImage } from "pdf-lib";

export type SayfaBoyutu = "a4" | "letter" | "gorsel";
export type KenarBoslugu = "yok" | "dar" | "normal";

export interface GorselPdfSecenekleri {
    sayfa: SayfaBoyutu;
    kenar: KenarBoslugu;
}

// PDF points (1/72 inch).
const SAYFA_OLCULERI: Record<Exclude<SayfaBoyutu, "gorsel">, [number, number]> = {
    a4: [595.28, 841.89],
    letter: [612, 792],
};
const KENAR_PUANI: Record<KenarBoslugu, number> = { yok: 0, dar: 18, normal: 36 };
/** Image pixels are treated as CSS pixels (96 per inch) when the page takes the image's size. */
const PIKSEL_PUAN = 72 / 96;

/**
 * EXIF orientation of a JPEG (1 = upright). pdf-lib embeds JPEG bytes as they
 * are, so a rotated phone photo has to be redrawn upright first.
 */
export function jpegYonu(veri: Uint8Array): number {
    const g = new DataView(veri.buffer, veri.byteOffset, veri.byteLength);
    let i = 2;
    while (i + 4 < g.byteLength) {
        if (g.getUint8(i) !== 0xff) return 1;
        const isaret = g.getUint8(i + 1);
        const uzunluk = g.getUint16(i + 2);
        if (isaret === 0xe1 && g.getUint32(i + 4) === 0x45786966) {
            const tiff = i + 10;
            if (tiff + 8 > g.byteLength) return 1;
            const kucukSonlu = g.getUint16(tiff) === 0x4949;
            const ifd = tiff + g.getUint32(tiff + 4, kucukSonlu);
            if (ifd + 2 > g.byteLength) return 1;
            const sayi = g.getUint16(ifd, kucukSonlu);
            for (let k = 0; k < sayi; k++) {
                const giris = ifd + 2 + k * 12;
                if (giris + 10 > g.byteLength) return 1;
                if (g.getUint16(giris, kucukSonlu) === 0x0112) return g.getUint16(giris + 8, kucukSonlu);
            }
            return 1;
        }
        if (isaret === 0xda) return 1; // Image data starts; no EXIF before it.
        i += 2 + uzunluk;
    }
    return 1;
}

export function jpegMi(v: Uint8Array) {
    return v[0] === 0xff && v[1] === 0xd8 && v[2] === 0xff;
}

export function pngMi(v: Uint8Array) {
    return v[0] === 0x89 && v[1] === 0x50 && v[2] === 0x4e && v[3] === 0x47;
}

async function tuvaleCiz(dosya: File): Promise<HTMLCanvasElement> {
    const url = URL.createObjectURL(dosya);
    try {
        const resim = new Image();
        resim.decoding = "async";
        resim.src = url;
        await resim.decode();
        let genislik = resim.naturalWidth || 1024;
        let yukseklik = resim.naturalHeight || 1024;
        // Vector images have no pixel size of their own; draw them large enough to stay sharp.
        if (dosya.type === "image/svg+xml" || dosya.name.toLowerCase().endsWith(".svg")) {
            const olcek = Math.max(1, 2000 / Math.max(genislik, yukseklik));
            genislik = Math.round(genislik * olcek);
            yukseklik = Math.round(yukseklik * olcek);
        }
        const tuval = document.createElement("canvas");
        tuval.width = genislik;
        tuval.height = yukseklik;
        const baglam = tuval.getContext("2d");
        if (!baglam) throw new Error("Tuval oluşturulamadı.");
        // <img> applies EXIF orientation itself, so the drawing comes out upright.
        baglam.drawImage(resim, 0, 0, genislik, yukseklik);
        return tuval;
    } catch {
        throw new Error(`"${dosya.name}" açılamadı; bu görsel biçimi tarayıcınızda desteklenmiyor olabilir.`);
    } finally {
        URL.revokeObjectURL(url);
    }
}

function tuvaldenBayt(tuval: HTMLCanvasElement, tur: "image/png" | "image/jpeg"): Promise<Uint8Array> {
    return new Promise((coz, reddet) => {
        tuval.toBlob(
            async (blob) => {
                if (!blob) return reddet(new Error("Görsel kodlanamadı."));
                coz(new Uint8Array(await blob.arrayBuffer()));
            },
            tur,
            0.92,
        );
    });
}

async function gorseliGom(pdf: PDFDocument, dosya: File): Promise<PDFImage> {
    const veri = new Uint8Array(await dosya.arrayBuffer());
    // JPEG and PNG go in unchanged (no quality loss) whenever possible.
    if (jpegMi(veri) && jpegYonu(veri) === 1) {
        try {
            return await pdf.embedJpg(veri);
        } catch {
            // Unusual JPEG variant: fall back to redrawing it.
        }
    }
    if (pngMi(veri)) {
        try {
            return await pdf.embedPng(veri);
        } catch {
            // Fall through.
        }
    }
    const tuval = await tuvaleCiz(dosya);
    return jpegMi(veri)
        ? pdf.embedJpg(await tuvaldenBayt(tuval, "image/jpeg"))
        : pdf.embedPng(await tuvaldenBayt(tuval, "image/png"));
}

function sayfayaYerlestir(pdf: PDFDocument, gorsel: PDFImage, secenek: GorselPdfSecenekleri) {
    const { width: gw, height: gh } = gorsel;
    if (secenek.sayfa === "gorsel") {
        const kenar = KENAR_PUANI[secenek.kenar];
        const w = gw * PIKSEL_PUAN;
        const h = gh * PIKSEL_PUAN;
        const sayfa = pdf.addPage([w + 2 * kenar, h + 2 * kenar]);
        sayfa.drawImage(gorsel, { x: kenar, y: kenar, width: w, height: h });
        return;
    }
    const [kisa, uzun] = SAYFA_OLCULERI[secenek.sayfa];
    // Landscape images get landscape pages.
    const [sw, sh] = gw > gh ? [uzun, kisa] : [kisa, uzun];
    const kenar = KENAR_PUANI[secenek.kenar];
    const olcek = Math.min((sw - 2 * kenar) / gw, (sh - 2 * kenar) / gh);
    const w = gw * olcek;
    const h = gh * olcek;
    const sayfa = pdf.addPage([sw, sh]);
    sayfa.drawImage(gorsel, { x: (sw - w) / 2, y: (sh - h) / 2, width: w, height: h });
}

/** One PDF with one page per image, in the given order. */
export async function gorsellerdenPdf(
    dosyalar: File[],
    secenek: GorselPdfSecenekleri,
): Promise<Uint8Array> {
    const pdf = await PDFDocument.create();
    pdf.setProducer("aletkutusu.dev PDF Dönüştürücü");
    pdf.setCreator("aletkutusu.dev");
    for (const dosya of dosyalar) {
        sayfayaYerlestir(pdf, await gorseliGom(pdf, dosya), secenek);
    }
    return pdf.save();
}

export async function sayfaSayisi(veri: Uint8Array): Promise<number | null> {
    try {
        const pdf = await PDFDocument.load(veri, { updateMetadata: false, ignoreEncryption: true });
        return pdf.getPageCount();
    } catch {
        return null;
    }
}
