/**
 * Keeps the engine's two large files (soffice.wasm and soffice.data, about
 * 50 MB to download) in the browser's Cache Storage, which the browser keeps
 * as site data, so a returning visitor does not download them again. Left to
 * the ordinary HTTP cache they come back on nearly every visit: the CDN allows
 * them only 20 minutes there (max-age=1200), and browsers also drop files this
 * large from that cache early.
 *
 * The CDN address is "zetaoffice_latest", so a new release replaces the files
 * in place, and soffice.js (small, left to the HTTP cache) has to match them.
 * Each load therefore asks the CDN for the files' Last-Modified with a HEAD
 * request (a few hundred bytes) and downloads again only what has changed.
 */

const ONBELLEK_ADI = "pdf-motoru";
/** Last-Modified of the CDN copy a cached file was downloaded from. */
const SURUM_BASLIGI = "x-motor-surumu";

const INDIRILEMEDI = "Dönüştürme motoru indirilemedi. İnternet bağlantınızı kontrol edin.";

const DOSYALAR = [
    { ad: "soffice.wasm", tur: "application/wasm" },
    { ad: "soffice.data", tur: "application/octet-stream" },
] as const;

export interface MotorDosyalari {
    /** soffice.wasm, ready for WebAssembly.instantiateStreaming. */
    wasm: Response;
    /** The contents of soffice.data. */
    data: ArrayBuffer;
}

interface SunucuBilgisi {
    surum: string | null;
    boyut: number;
}

interface Indirilen {
    veri: Blob;
    surum: string | null;
}

/** null when the CDN cannot be reached; the cached copy is used as it is then. */
async function sunucuBilgisi(adres: string): Promise<SunucuBilgisi | null> {
    try {
        const cevap = await fetch(adres, { method: "HEAD", cache: "no-store" });
        if (!cevap.ok) return null;
        return {
            surum: cevap.headers.get("last-modified"),
            boyut: Number(cevap.headers.get("content-length")) || 0,
        };
    } catch {
        return null;
    }
}

/**
 * XMLHttpRequest rather than fetch: its progress counts the bytes as they
 * arrive compressed, which is what Content-Length (the progress total) measures.
 */
function indir(adres: string, sureSiniri: number, ilerle: (yuklenen: number) => void): Promise<Indirilen> {
    return new Promise((coz, reddet) => {
        const xhr = new XMLHttpRequest();
        xhr.open("GET", adres);
        xhr.responseType = "blob";
        xhr.timeout = sureSiniri;
        xhr.onprogress = (olay) => ilerle(olay.loaded);
        xhr.onload = () => {
            if (xhr.status === 200) {
                coz({ veri: xhr.response as Blob, surum: xhr.getResponseHeader("last-modified") });
            } else {
                reddet(new Error(INDIRILEMEDI));
            }
        };
        xhr.onerror = () => reddet(new Error(INDIRILEMEDI));
        xhr.ontimeout = () => reddet(new Error(INDIRILEMEDI));
        xhr.send();
    });
}

/**
 * Returns the engine files from the cache, downloading the ones it lacks or
 * that the CDN has replaced. Returns null when the browser offers no Cache
 * Storage (some private windows): the engine then downloads them itself, as
 * it would without this cache.
 */
export async function motorDosyalariniHazirla(
    tabanAdres: string,
    ilerleme: (oran: number | null) => void,
    sureSiniri: number,
): Promise<MotorDosyalari | null> {
    let onbellek: Cache;
    try {
        onbellek = await caches.open(ONBELLEK_ADI);
    } catch {
        return null;
    }

    const dosyalar = await Promise.all(
        DOSYALAR.map(async ({ ad, tur }) => {
            const adres = tabanAdres + ad;
            const [kayitli, sunucu] = await Promise.all([
                onbellek.match(adres).catch(() => undefined),
                sunucuBilgisi(adres),
            ]);
            return { adres, tur, kayitli, sunucu };
        }),
    );

    // Without a version to compare against, a cached copy could be stale.
    if (dosyalar.some((d) => d.sunucu && !d.sunucu.surum)) return null;

    const eksikler = dosyalar.filter(
        (d) => !d.kayitli || (d.sunucu !== null && d.kayitli.headers.get(SURUM_BASLIGI) !== d.sunucu.surum),
    );
    const toplam = eksikler.reduce((t, d) => t + (d.sunucu?.boyut ?? 0), 0);
    const yuklenen = new Map<string, number>();
    const ilerlemeyiBildir = () => {
        if (toplam === 0) return ilerleme(null);
        let alinan = 0;
        for (const miktar of yuklenen.values()) alinan += miktar;
        ilerleme(Math.min(1, alinan / toplam));
    };
    if (eksikler.length > 0) ilerlemeyiBildir();

    const indirilenler = new Map<string, Indirilen>();
    await Promise.all(
        eksikler.map(async ({ adres, tur }) => {
            const indirilen = await indir(adres, sureSiniri, (miktar) => {
                yuklenen.set(adres, miktar);
                ilerlemeyiBildir();
            });
            indirilenler.set(adres, indirilen);
            if (!indirilen.surum) return;
            try {
                await onbellek.put(
                    adres,
                    new Response(indirilen.veri, {
                        headers: { "content-type": tur, [SURUM_BASLIGI]: indirilen.surum },
                    }),
                );
            } catch {
                // Storage full or refused: use the download this time and try again next visit.
            }
        }),
    );

    const yanit = ({ adres, tur, kayitli }: (typeof dosyalar)[number]): Response => {
        const indirilen = indirilenler.get(adres);
        if (indirilen) return new Response(indirilen.veri, { headers: { "content-type": tur } });
        return kayitli!;
    };
    const [wasm, data] = dosyalar;
    return { wasm: yanit(wasm), data: await yanit(data).arrayBuffer() };
}

/** Drops the cached files, e.g. when a cached copy turns out to be unusable. */
export async function motorOnbelleginiSil(): Promise<void> {
    try {
        await caches.delete(ONBELLEK_ADI);
    } catch {
        // Nothing cached, or no Cache Storage.
    }
}
