/**
 * Lightens the pictures inside an office file so that the document fits in
 * the conversion engine's memory.
 *
 * The engine is built with a fixed 1 GB of memory and keeps every picture it
 * has drawn in decoded form (width × height × 4 bytes, 48 MB for a
 * 12-megapixel photo; every frame of an animated GIF). A deck with a couple of
 * dozen phone photos or a few long GIFs fills that memory and the engine
 * aborts. So, before the engine sees the file:
 * - animated GIFs are reduced to their first frame, which is all a PDF shows;
 * - when the photos alone would not fit, the large ones are scaled down. The
 *   page layout is unchanged: documents store the displayed size of a picture
 *   separately from its pixels.
 * OOXML and ODF files are ZIP archives with the pictures in a media folder.
 * Old binary files (.ppt, .doc, .xls) are handled in eskiOfisBelgesi.ts.
 */
import { oleBelgesiMi, oleGifleriniDurdur } from "./eskiOfisBelgesi";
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
    /**
     * How many photos were scaled down. Animated GIFs reduced to their first
     * frame are not counted: the PDF looks the same either way.
     */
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

/** Whether a GIF has more than one frame. */
function hareketliGifMi(v: Uint8Array): boolean {
    if (v.length < 13 || v[0] !== 0x47 || v[1] !== 0x49 || v[2] !== 0x46 || v[3] !== 0x38) return false;
    const renkTablosu = (paket: number) => (paket & 0x80 ? 3 * 2 ** ((paket & 7) + 1) : 0);
    let i = 13 + renkTablosu(v[10]);
    let kare = 0;
    while (i < v.length) {
        if (v[i] === 0x2c) {
            // Image: descriptor, optional local colour table, LZW code size, then data blocks.
            if (++kare > 1) return true;
            i += 10 + renkTablosu(v[i + 9]) + 1;
        } else if (v[i] === 0x21) {
            i += 2; // extension: introducer and label, then data blocks
        } else {
            return false; // trailer or damaged data
        }
        while (i < v.length && v[i] !== 0) i += v[i] + 1;
        i++;
    }
    return false;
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

/**
 * Decodes a picture and encodes it again, at `boyut` or its own size. For an
 * animated GIF the browser decodes only the first frame.
 */
async function yenidenCiz(
    veri: Uint8Array,
    kaynakTuru: string,
    hedefTuru: string,
    boyut?: [number, number],
): Promise<Uint8Array | null> {
    let bitmap: ImageBitmap | null = null;
    try {
        bitmap = await createImageBitmap(new Blob([veri as BlobPart], { type: kaynakTuru }));
        const [genislik, yukseklik] = boyut ?? [bitmap.width, bitmap.height];
        const tuval = document.createElement("canvas");
        tuval.width = genislik;
        tuval.height = yukseklik;
        const baglam = tuval.getContext("2d");
        if (!baglam) return null;
        baglam.imageSmoothingQuality = "high";
        baglam.drawImage(bitmap, 0, 0, genislik, yukseklik);
        const blob = await new Promise<Blob | null>((coz) => tuval.toBlob(coz, hedefTuru, JPEG_KALITESI));
        return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
    } catch {
        // A picture the browser cannot decode (e.g. an unusual JPEG) stays as it is.
        return null;
    } finally {
        bitmap?.close();
    }
}

async function zipiHafiflet(dosya: File): Promise<HafifletmeSonucu> {
    const { default: JSZip } = await import("jszip");
    let zip: InstanceType<typeof JSZip>;
    try {
        zip = await JSZip.loadAsync(await dosya.arrayBuffer());
    } catch {
        // Not a readable archive: let the engine report it.
        return { dosya, kucultulen: 0 };
    }

    let degisen = 0;
    const gorseller: Gorsel[] = [];
    for (const kayit of Object.values(zip.files)) {
        if (kayit.dir || !MEDYA_YOLU.test(kayit.name)) continue;
        const veri = await kayit.async("uint8array");
        if (hareketliGifMi(veri)) {
            // PNG bytes under the .gif name: LibreOffice detects the format from the content.
            const ilkKare = await yenidenCiz(veri, "image/gif", "image/png");
            if (ilkKare) {
                zip.file(kayit.name, ilkKare, { compression: "STORE" });
                degisen++;
            }
            continue;
        }
        const bilgi = gorselBilgisi(kayit.name, veri);
        if (bilgi) gorseller.push(bilgi);
    }

    let kucultulen = 0;
    if (tahminiBellek(gorseller, Infinity, dosya.size) > BELLEK_BUTCESI) {
        const sinir =
            KENAR_SINIRLARI.find((s) => tahminiBellek(gorseller, s, dosya.size) <= BELLEK_BUTCESI) ??
            KENAR_SINIRLARI[KENAR_SINIRLARI.length - 1];
        for (const g of gorseller) {
            const [w, h] = hedefBoyut(g, sinir);
            if (w === g.genislik && h === g.yukseklik) continue;
            const yeni = await yenidenCiz(g.veri, `image/${g.tur}`, `image/${g.tur}`, [w, h]);
            if (!yeni) continue;
            // Pictures are already compressed; storing them avoids a slow, useless deflate.
            zip.file(g.ad, yeni, { compression: "STORE" });
            kucultulen++;
        }
    }
    if (degisen + kucultulen === 0) return { dosya, kucultulen: 0 };

    // ODF requires its "mimetype" entry to stay uncompressed.
    const mimetype = zip.file("mimetype");
    if (mimetype) zip.file("mimetype", await mimetype.async("uint8array"), { compression: "STORE" });

    const veri = await zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
    return { dosya: new File([veri as BlobPart], dosya.name, { type: dosya.type }), kucultulen };
}

export async function belgeyiHafiflet(dosya: File): Promise<HafifletmeSonucu> {
    const uzanti = dosya.name.split(".").pop()?.toLowerCase() ?? "";
    if (ZIP_UZANTILARI.has(uzanti)) return zipiHafiflet(dosya);

    if (oleBelgesiMi(new Uint8Array(await dosya.slice(0, 8).arrayBuffer()))) {
        const veri = new Uint8Array(await dosya.arrayBuffer());
        if (oleGifleriniDurdur(veri) > 0) {
            return { dosya: new File([veri as BlobPart], dosya.name, { type: dosya.type }), kucultulen: 0 };
        }
    }
    return { dosya, kucultulen: 0 };
}
