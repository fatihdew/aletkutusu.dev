/**
 * Shrinks the pictures inside an Office/ODF file when the document would not
 * fit in the conversion engine's memory.
 *
 * The engine is built with a fixed 1 GB of memory and keeps every picture it
 * has drawn in decoded form (width × height × 4 bytes, 48 MB for a
 * 12-megapixel photo). A deck with a couple of dozen phone photos fills that
 * memory and the engine aborts. These files are ZIP archives with the pictures
 * in a media folder, so the large ones can be scaled down in the browser before
 * the engine sees the file. The page layout is unchanged: documents store the
 * displayed size of a picture separately from its pixels.
 */
import { jpegMi, jpegYonu, pngMi } from "./gorselPdf";

/** Decoded pictures plus the file itself; above this the engine may run out of memory. */
const BELLEK_BUTCESI = 500 * 1024 * 1024;
/** Longest side the pictures are scaled down to, tried from the gentlest. */
const KENAR_SINIRLARI = [3072, 2560, 2048, 1600, 1280, 1024];
const JPEG_KALITESI = 0.9;

const ZIP_UZANTILARI = new Set([
    "docx", "docm", "dotx", "pptx", "pptm", "ppsx", "potx", "xlsx", "xlsm", "odt", "odp", "ods", "odg",
]);
const MEDYA_YOLU = /(^|\/)(media|Pictures)\/[^/]+$/i;

interface Gorsel {
    ad: string;
    veri: Uint8Array;
    tur: "jpeg" | "png";
    genislik: number;
    yukseklik: number;
    /** Rotated phone photos are left alone: re-encoding would drop the rotation. */
    kucultulebilir: boolean;
}

export interface HafifletmeSonucu {
    dosya: File;
    /** How many pictures were scaled down (0: the file is passed on unchanged). */
    kucultulen: number;
}

function pngBoyutu(v: Uint8Array): [number, number] | null {
    if (v.length < 24) return null;
    const g = new DataView(v.buffer, v.byteOffset, v.byteLength);
    return [g.getUint32(16), g.getUint32(20)];
}

function jpegBoyutu(v: Uint8Array): [number, number] | null {
    const g = new DataView(v.buffer, v.byteOffset, v.byteLength);
    let i = 2;
    while (i + 9 < g.byteLength) {
        if (g.getUint8(i) !== 0xff) return null;
        const isaret = g.getUint8(i + 1);
        if (isaret === 0xff) {
            i++; // fill byte
            continue;
        }
        // Start-of-frame markers carry the size (C4, C8 and CC are other tables).
        if (isaret >= 0xc0 && isaret <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(isaret)) {
            return [g.getUint16(i + 7), g.getUint16(i + 5)];
        }
        i += 2 + g.getUint16(i + 2);
    }
    return null;
}

function gorselBilgisi(ad: string, veri: Uint8Array): Gorsel | null {
    if (jpegMi(veri)) {
        const boyut = jpegBoyutu(veri);
        if (!boyut) return null;
        return { ad, veri, tur: "jpeg", genislik: boyut[0], yukseklik: boyut[1], kucultulebilir: jpegYonu(veri) === 1 };
    }
    if (pngMi(veri)) {
        const boyut = pngBoyutu(veri);
        if (!boyut) return null;
        return { ad, veri, tur: "png", genislik: boyut[0], yukseklik: boyut[1], kucultulebilir: true };
    }
    return null;
}

function hedefBoyut(g: Gorsel, sinir: number): [number, number] {
    const uzun = Math.max(g.genislik, g.yukseklik);
    if (!g.kucultulebilir || uzun <= sinir) return [g.genislik, g.yukseklik];
    const oran = sinir / uzun;
    return [Math.max(1, Math.round(g.genislik * oran)), Math.max(1, Math.round(g.yukseklik * oran))];
}

function tahminiBellek(gorseller: Gorsel[], sinir: number, dosyaBoyutu: number): number {
    return gorseller.reduce((toplam, g) => {
        const [w, h] = hedefBoyut(g, sinir);
        return toplam + w * h * 4;
    }, dosyaBoyutu);
}

async function kucult(g: Gorsel, genislik: number, yukseklik: number): Promise<Uint8Array | null> {
    let bitmap: ImageBitmap | null = null;
    try {
        bitmap = await createImageBitmap(new Blob([g.veri as BlobPart], { type: `image/${g.tur}` }));
        const tuval = document.createElement("canvas");
        tuval.width = genislik;
        tuval.height = yukseklik;
        const baglam = tuval.getContext("2d");
        if (!baglam) return null;
        baglam.imageSmoothingQuality = "high";
        baglam.drawImage(bitmap, 0, 0, genislik, yukseklik);
        const blob = await new Promise<Blob | null>((coz) =>
            tuval.toBlob(coz, `image/${g.tur}`, JPEG_KALITESI),
        );
        return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
    } catch {
        // A picture the browser cannot decode (e.g. an unusual JPEG) stays as it is.
        return null;
    } finally {
        bitmap?.close();
    }
}

export async function belgeyiHafiflet(dosya: File): Promise<HafifletmeSonucu> {
    const uzanti = dosya.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ZIP_UZANTILARI.has(uzanti)) return { dosya, kucultulen: 0 };

    const { default: JSZip } = await import("jszip");
    let zip: InstanceType<typeof JSZip>;
    try {
        zip = await JSZip.loadAsync(await dosya.arrayBuffer());
    } catch {
        // Not a readable archive: let the engine report it.
        return { dosya, kucultulen: 0 };
    }

    const gorseller: Gorsel[] = [];
    for (const kayit of Object.values(zip.files)) {
        if (kayit.dir || !MEDYA_YOLU.test(kayit.name)) continue;
        const bilgi = gorselBilgisi(kayit.name, await kayit.async("uint8array"));
        if (bilgi) gorseller.push(bilgi);
    }

    if (tahminiBellek(gorseller, Infinity, dosya.size) <= BELLEK_BUTCESI) {
        return { dosya, kucultulen: 0 };
    }
    const sinir =
        KENAR_SINIRLARI.find((s) => tahminiBellek(gorseller, s, dosya.size) <= BELLEK_BUTCESI) ??
        KENAR_SINIRLARI[KENAR_SINIRLARI.length - 1];

    let kucultulen = 0;
    for (const g of gorseller) {
        const [w, h] = hedefBoyut(g, sinir);
        if (w === g.genislik && h === g.yukseklik) continue;
        const yeni = await kucult(g, w, h);
        if (!yeni) continue;
        // Pictures are already compressed; storing them avoids a slow, useless deflate.
        zip.file(g.ad, yeni, { compression: "STORE" });
        kucultulen++;
    }
    if (kucultulen === 0) return { dosya, kucultulen: 0 };

    // ODF requires its "mimetype" entry to stay uncompressed.
    const mimetype = zip.file("mimetype");
    if (mimetype) zip.file("mimetype", await mimetype.async("uint8array"), { compression: "STORE" });

    const veri = await zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
    return { dosya: new File([veri as BlobPart], dosya.name, { type: dosya.type }), kucultulen };
}
