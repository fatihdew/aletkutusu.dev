/**
 * Animated GIFs in old binary Office files (.ppt, .doc, .xls).
 *
 * These files are OLE compound files. Office stores an inserted GIF as a PNG
 * of its first frame and keeps the original GIF in a private "msOG" chunk of
 * that PNG. LibreOffice prefers the GIF and decodes every frame into memory, so
 * a few long animations (a 720×1280 GIF with 200 frames is hundreds of
 * megabytes) fill the engine's fixed memory. A PDF shows a still picture
 * anyway, so the chunk is renamed and LibreOffice uses the PNG instead.
 *
 * The file is patched in place without changing any length, so the compound
 * file's sector tables and the documents' picture offsets stay valid.
 */

const OLE_IMZASI = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const PNG_IMZASI = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
/** Sector numbers from here up end a chain or mark special sectors. */
const ZINCIR_SONU = 0xfffffffa;
/** "msOX": an ancillary, private chunk type that every PNG reader skips. */
const YENI_PARCA_TURU = [0x6d, 0x73, 0x4f, 0x58];

let crcTablosu: Uint32Array | null = null;

function crc32(...parcalar: ArrayLike<number>[]): number {
    if (!crcTablosu) {
        crcTablosu = new Uint32Array(256);
        for (let n = 0; n < 256; n++) {
            let c = n;
            for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
            crcTablosu[n] = c >>> 0;
        }
    }
    let c = 0xffffffff;
    for (const parca of parcalar) {
        for (let i = 0; i < parca.length; i++) c = crcTablosu[(c ^ parca[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
}

export function oleBelgesiMi(v: Uint8Array): boolean {
    return v.length >= OLE_IMZASI.length && OLE_IMZASI.every((b, i) => v[i] === b);
}

/** Renames the "msOG" chunks of the PNGs in one stream; returns how many. */
function akistakiGifleriDurdur(v: Uint8Array, zincir: number[], sektor: number, boyut: number): number {
    // Streams are scattered over sectors: work on a contiguous copy, write through the sector map.
    const akis = new Uint8Array(boyut);
    zincir.forEach((s, i) => {
        const bas = (s + 1) * sektor;
        akis.set(v.subarray(bas, bas + Math.min(sektor, boyut - i * sektor)), i * sektor);
    });
    const dosyadakiYeri = (o: number) => (zincir[Math.floor(o / sektor)] + 1) * sektor + (o % sektor);
    const yaz = (o: number, baytlar: number[]) => {
        for (const [k, b] of baytlar.entries()) v[dosyadakiYeri(o + k)] = b;
    };
    const g = new DataView(akis.buffer);

    let durdurulan = 0;
    let i = akis.indexOf(0x89);
    while (i !== -1) {
        let sonraki = i + 1;
        if (PNG_IMZASI.every((b, k) => akis[i + k] === b)) {
            let p = i + 8;
            while (p + 12 <= akis.length) {
                const uzunluk = g.getUint32(p);
                if (uzunluk > akis.length - p - 12) break;
                const tur = String.fromCharCode(...akis.subarray(p + 4, p + 8));
                if (tur === "msOG") {
                    const crc = crc32(YENI_PARCA_TURU, akis.subarray(p + 8, p + 8 + uzunluk));
                    yaz(p + 4, YENI_PARCA_TURU);
                    yaz(p + 8 + uzunluk, [crc >>> 24, (crc >>> 16) & 0xff, (crc >>> 8) & 0xff, crc & 0xff]);
                    durdurulan++;
                }
                p += 12 + uzunluk;
                if (tur === "IEND") break;
            }
            sonraki = Math.max(sonraki, p);
        }
        i = akis.indexOf(0x89, sonraki);
    }
    return durdurulan;
}

/**
 * Makes LibreOffice use the still picture of every animated GIF in a compound
 * file. Changes `v` in place and returns how many GIFs were affected; a file it
 * cannot follow is left untouched.
 */
export function oleGifleriniDurdur(v: Uint8Array): number {
    if (v.length < 512 || !oleBelgesiMi(v)) return 0;
    const g = new DataView(v.buffer, v.byteOffset, v.byteLength);
    const sektor = 2 ** g.getUint16(0x1e, true);
    if (sektor !== 512 && sektor !== 4096) return 0;
    const konum = (s: number) => (s + 1) * sektor;
    const sektorVarMi = (s: number) => konum(s) + sektor <= v.length;
    const sektordekiSayi = sektor / 4;

    // The FAT's own sectors are listed in the header, then in a chain of DIFAT sectors.
    const fatSektorSayisi = g.getUint32(0x2c, true);
    const fatSektorleri: number[] = [];
    for (let i = 0; i < 109 && fatSektorleri.length < fatSektorSayisi; i++) {
        fatSektorleri.push(g.getUint32(0x4c + i * 4, true));
    }
    for (let d = g.getUint32(0x44, true); fatSektorleri.length < fatSektorSayisi && d < ZINCIR_SONU; ) {
        if (!sektorVarMi(d)) return 0;
        for (let i = 0; i < sektordekiSayi - 1 && fatSektorleri.length < fatSektorSayisi; i++) {
            fatSektorleri.push(g.getUint32(konum(d) + i * 4, true));
        }
        d = g.getUint32(konum(d) + sektor - 4, true);
    }
    const fat = new Uint32Array(fatSektorleri.length * sektordekiSayi);
    for (const [j, s] of fatSektorleri.entries()) {
        if (!sektorVarMi(s)) return 0;
        for (let i = 0; i < sektordekiSayi; i++) fat[j * sektordekiSayi + i] = g.getUint32(konum(s) + i * 4, true);
    }

    const zincir = (bas: number): number[] | null => {
        const sonuc: number[] = [];
        for (let s = bas; s < ZINCIR_SONU; s = fat[s]) {
            // A broken or looping chain: give up on this stream.
            if (s >= fat.length || !sektorVarMi(s) || sonuc.length >= fat.length) return null;
            sonuc.push(s);
        }
        return sonuc;
    };

    const dizin = zincir(g.getUint32(0x30, true));
    if (!dizin) return 0;
    // Smaller streams live in the mini stream; pictures are never that small.
    const kucukAkisSiniri = g.getUint32(0x38, true);
    let durdurulan = 0;
    for (const s of dizin) {
        for (let e = konum(s); e < konum(s) + sektor; e += 128) {
            if (v[e + 0x42] !== 2) continue; // not a stream
            const boyut = g.getUint32(e + 0x78, true);
            if (boyut < kucukAkisSiniri) continue;
            const akisZinciri = zincir(g.getUint32(e + 0x74, true));
            if (!akisZinciri || akisZinciri.length * sektor < boyut) continue;
            durdurulan += akistakiGifleriDurdur(v, akisZinciri, sektor, boyut);
        }
    }
    return durdurulan;
}
