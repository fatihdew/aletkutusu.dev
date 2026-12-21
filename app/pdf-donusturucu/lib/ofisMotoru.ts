/**
 * Loads LibreOffice (ZetaOffice, compiled to WebAssembly) in the browser and
 * converts office documents to PDF with it. Files never leave the device: they
 * are written into the engine's in-memory file system and read back from it.
 *
 * The engine needs a cross-origin isolated page (SharedArrayBuffer for its
 * threads); next.config.ts sends the headers for /pdf-donusturucu.
 */

import { belgeyiHafiflet } from "./belgeyiHafiflet";
import { motorDosyalariniHazirla, motorOnbelleginiSil } from "./motorOnbellegi";

/** Where soffice.js/.wasm/.data are served from. Override to self-host. */
const MOTOR_ADRESI = (
    process.env.NEXT_PUBLIC_ZETAOFFICE_URL || "https://cdn.zetaoffice.net/zetaoffice_latest/"
).replace(/\/?$/, "/");

const DONUSTURME_SURESI_SINIRI = 5 * 60_000;
const YUKLEME_SURESI_SINIRI = 10 * 60_000;

/**
 * Office fonts the engine does not ship, each mapped to the bundled font that
 * is closest in width and visual size (measured against the originals). Left
 * alone, LibreOffice falls back to Noto Sans, which is about 10% larger and
 * wider than Aptos, the default font of current Office: slide titles grow,
 * wrap onto more lines and push the rest of the slide out of place.
 */
const YAZI_TIPI_ESLEMELERI: [aranan: string, yerine: string][] = [
    ["Aptos", "Carlito"],
    ["Aptos Display", "Carlito"],
    ["Aptos Light", "Carlito"],
    ["Aptos SemiBold", "Carlito"],
    ["Aptos ExtraBold", "Carlito"],
    ["Aptos Black", "Carlito"],
    ["Aptos Narrow", "Liberation Sans Narrow"],
    ["Aptos Mono", "Liberation Mono"],
    ["Segoe UI", "Liberation Sans"],
    ["Segoe UI Semibold", "Liberation Sans"],
    ["Segoe UI Light", "Carlito"],
    ["Segoe UI Semilight", "Carlito"],
    ["Verdana", "DejaVu Sans"],
    ["Tahoma", "DejaVu Sans Condensed"],
    ["Trebuchet MS", "Liberation Sans"],
    ["Franklin Gothic Book", "Liberation Sans"],
    ["Franklin Gothic Medium", "Liberation Sans"],
    ["Bahnschrift", "Liberation Sans"],
    ["Gill Sans MT", "Carlito"],
    ["Candara", "Linux Biolinum G"],
    ["Corbel", "Linux Biolinum G"],
    ["Georgia", "Caladea"],
    ["Constantia", "Caladea"],
    ["Book Antiqua", "Caladea"],
    ["Palatino Linotype", "Caladea"],
    ["Garamond", "Linux Libertine G"],
    // Added from this site (EK_YAZI_TIPLERI): the same width as Comic Sans MS for
    // every character, so lines break exactly where PowerPoint breaks them.
    ["Comic Sans MS", "Comic Relief"],
];

/**
 * Fonts the engine does not ship, served by this site and copied into the
 * engine's font folder before it starts. Comic Relief (SIL Open Font License,
 * see OFL.txt beside it) is a metric copy of Comic Sans MS; no bundled font is
 * close enough, and a narrower one lets text run under pictures beside it.
 */
const EK_YAZI_TIPI_ADRESI = "/pdf-motoru/yazi-tipleri/";
const EK_YAZI_TIPLERI = ["ComicRelief-Regular.ttf", "ComicRelief-Bold.ttf"];
const YAZI_TIPI_DIZINI = "/instdir/share/fonts/truetype";

const KAYIT_DIZINI = "/instdir/share/registry";

const xmlKacir = (metin: string) =>
    metin.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/**
 * The mappings above as a configuration layer for LibreOffice's font replacement
 * table (Tools › Options › Fonts), which applies to PDF export as well.
 */
function motorAyarlari(): string {
    const ciftler = YAZI_TIPI_ESLEMELERI.map(
        ([aranan, yerine], i) =>
            `<node oor:name="aletkutusu-${i}" oor:op="replace">` +
            `<prop oor:name="ReplaceFont"><value>${xmlKacir(aranan)}</value></prop>` +
            `<prop oor:name="SubstituteFont"><value>${xmlKacir(yerine)}</value></prop>` +
            `<prop oor:name="Always"><value>true</value></prop>` +
            `<prop oor:name="OnScreenOnly"><value>false</value></prop>` +
            `</node>`,
    ).join("");
    return (
        `<?xml version="1.0"?>` +
        `<oor:data xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:oor="http://openoffice.org/2001/registry">` +
        `<dependency file="main"/>` +
        `<oor:component-data oor:name="Common" oor:package="org.openoffice.Office">` +
        `<node oor:name="Font"><node oor:name="Substitution">` +
        `<prop oor:name="Replacement"><value>true</value></prop>` +
        `<node oor:name="FontPairs">${ciftler}</node>` +
        `</node></node></oor:component-data></oor:data>`
    );
}

export type MotorDurumu =
    | { asama: "bosta" }
    | { asama: "indiriliyor"; oran: number | null }
    | { asama: "baslatiliyor" }
    | { asama: "hazir" }
    | { asama: "hata"; mesaj: string; coktu?: boolean };

export interface DonusturmeSonucu {
    pdf: Uint8Array;
    /** Pictures scaled down so the document fits in the engine's memory. */
    kucultulenGorsel: number;
}

interface EmscriptenFS {
    writeFile(yol: string, veri: Uint8Array | string): void;
    readFile(yol: string): Uint8Array;
    unlink(yol: string): void;
    mkdirTree(yol: string): void;
}

interface ZetaHelperMain {
    Module: {
        setStatus?: (metin: string) => void;
        print?: (metin: string) => void;
        printErr?: (metin: string) => void;
        preRun?: (() => void)[];
        /** Emscripten: the contents of soffice.data, in place of downloading it. */
        getPreloadedPackage?: (adres: string, boyut: number) => ArrayBuffer | null;
        /** Emscripten: compiles soffice.wasm, in place of downloading it. */
        instantiateWasm?: (
            baglantilar: WebAssembly.Imports,
            teslimEt: (ornek: WebAssembly.Instance, modul: WebAssembly.Module) => void,
        ) => object;
    };
    FS: EmscriptenFS;
    thrPort: MessagePort;
    start(hazir: () => void): void;
}

type ZetaHelperMainSinifi = new (
    threadJs: string,
    secenekler: { threadJsType: "module"; wasmPkg: string; blockPageScroll: boolean },
) => ZetaHelperMain;

type IsParcacigiCevabi =
    | { cmd: "start" }
    | { cmd: "converted"; id: string; filter: string }
    | { cmd: "error"; id: string; message: string };

let durum: MotorDurumu = { asama: "bosta" };
const dinleyiciler = new Set<(d: MotorDurumu) => void>();
let motorSozu: Promise<OfisMotoru> | null = null;

/** Set once the engine has aborted; it cannot be restarted without reloading the page. */
let cokmeNedeni: string | null = null;
const cokmeDinleyicileri = new Set<(neden: string) => void>();

const BELLEK_DOLDU =
    "Dosya, tarayıcıdaki dönüştürme motorunun belleğine sığmadı. Dosyayı küçültüp (örneğin görselleri sıkıştırıp) tekrar deneyin.";
const MOTOR_DURDU = "Dönüştürme motoru durdu. Sayfayı yenileyip tekrar deneyin.";

function durumuBildir(yeni: MotorDurumu) {
    durum = yeni;
    for (const dinleyici of dinleyiciler) dinleyici(yeni);
}

/**
 * The engine reports an abort (most often running out of its fixed memory)
 * only through its log; the conversion waiting for it would never answer.
 */
function motorCoktu(kayit: string) {
    if (cokmeNedeni) return;
    cokmeNedeni = /OOM|enlarge memory/i.test(kayit) ? BELLEK_DOLDU : MOTOR_DURDU;
    console.debug("[LibreOffice] motor durdu:", kayit);
    durumuBildir({
        asama: "hata",
        mesaj: "Dönüştürme motoru durdu. Diğer dosyaları dönüştürmek için sayfayı yenileyin.",
        coktu: true,
    });
    for (const dinleyici of cokmeDinleyicileri) dinleyici(cokmeNedeni);
}

function motorKaydi(metin: string) {
    console.debug("[LibreOffice]", metin);
    if (metin.startsWith("Aborted(")) motorCoktu(metin);
}

export function motorDurumu(): MotorDurumu {
    return durum;
}

export function motorDurumunuIzle(dinleyici: (d: MotorDurumu) => void): () => void {
    dinleyiciler.add(dinleyici);
    return () => dinleyiciler.delete(dinleyici);
}

class OfisMotoru {
    private sira = 0;
    private kuyruk: Promise<unknown> = Promise.resolve();
    private bekleyenler = new Map<
        string,
        { coz: (cevap: IsParcacigiCevabi) => void; reddet: (hata: Error) => void }
    >();

    constructor(private zhm: ZetaHelperMain) {
        zhm.thrPort.onmessage = (event: MessageEvent<IsParcacigiCevabi>) => {
            const cevap = event.data;
            if (cevap.cmd !== "start") this.bekleyenler.get(cevap.id)?.coz(cevap);
        };
        cokmeDinleyicileri.add((neden) => {
            for (const { reddet } of this.bekleyenler.values()) reddet(new Error(neden));
        });
    }

    /**
     * Converts one file. Calls are queued because the engine handles one
     * document at a time; `basladi` runs when this file's turn comes.
     */
    donustur(dosya: File, basladi?: () => void): Promise<DonusturmeSonucu> {
        const sonuc = this.kuyruk.then(() => {
            basladi?.();
            return this.tekDonustur(dosya);
        });
        this.kuyruk = sonuc.catch(() => undefined);
        return sonuc;
    }

    private async tekDonustur(asil: File): Promise<DonusturmeSonucu> {
        if (cokmeNedeni) throw new Error(MOTOR_DURDU);
        const { dosya, kucultulen } = await belgeyiHafiflet(asil);

        const fs = this.zhm.FS;
        const id = String(++this.sira);
        const nokta = dosya.name.lastIndexOf(".");
        // LibreOffice detects the type from the extension, so keep it on the temporary name.
        const girdi = `/tmp/girdi-${id}${nokta > 0 ? dosya.name.slice(nokta).toLowerCase() : ""}`;
        const cikti = `/tmp/cikti-${id}.pdf`;

        fs.writeFile(girdi, new Uint8Array(await dosya.arrayBuffer()));
        try {
            const cevap = await new Promise<IsParcacigiCevabi>((coz, reddet) => {
                const zamanlayici = window.setTimeout(
                    () => reddet(new Error("Dönüştürme çok uzun sürdü ve durduruldu.")),
                    DONUSTURME_SURESI_SINIRI,
                );
                this.bekleyenler.set(id, {
                    coz: (c) => {
                        window.clearTimeout(zamanlayici);
                        coz(c);
                    },
                    reddet: (hata) => {
                        window.clearTimeout(zamanlayici);
                        reddet(hata);
                    },
                });
                this.zhm.thrPort.postMessage({ cmd: "convert", id, from: girdi, to: cikti });
            });
            if (cevap.cmd === "error") {
                console.debug("[LibreOffice] dönüştürme hatası:", cevap.message);
                throw new Error(
                    "Dosya açılamadı. Bozuk, parola korumalı ya da desteklenmeyen bir biçimde olabilir.",
                );
            }
            // Copy out of the engine's memory into an ordinary buffer.
            return { pdf: new Uint8Array(fs.readFile(cikti)), kucultulenGorsel: kucultulen };
        } finally {
            this.bekleyenler.delete(id);
            for (const yol of [girdi, cikti]) {
                try {
                    fs.unlink(yol);
                } catch {
                    // The output does not exist when the conversion failed.
                }
            }
        }
    }
}

/**
 * The extra fonts, or none if they cannot be fetched: the engine still works,
 * with its default font in their place.
 */
async function ekYaziTipleriniGetir(): Promise<{ ad: string; veri: Uint8Array }[]> {
    try {
        return await Promise.all(
            EK_YAZI_TIPLERI.map(async (ad) => {
                const cevap = await fetch(new URL(EK_YAZI_TIPI_ADRESI + ad, location.href));
                if (!cevap.ok) throw new Error(`${ad}: ${cevap.status}`);
                return { ad, veri: new Uint8Array(await cevap.arrayBuffer()) };
            }),
        );
    } catch (hata) {
        console.debug("[LibreOffice] ek yazı tipleri yüklenemedi:", hata);
        return [];
    }
}

async function wasmiDerle(
    yanit: Response,
    baglantilar: WebAssembly.Imports,
): Promise<WebAssembly.WebAssemblyInstantiatedSource> {
    if (typeof WebAssembly.instantiateStreaming === "function") {
        return WebAssembly.instantiateStreaming(yanit, baglantilar);
    }
    return WebAssembly.instantiate(await yanit.arrayBuffer(), baglantilar);
}

async function baslat(): Promise<OfisMotoru> {
    if (!window.crossOriginIsolated || typeof SharedArrayBuffer === "undefined") {
        throw new Error(
            "Tarayıcınız bu sayfada gereken güvenlik yalıtımını sağlayamadı. Sayfayı yenileyin veya güncel bir Chrome, Edge, Firefox ya da Safari kullanın.",
        );
    }

    durumuBildir({ asama: "indiriliyor", oran: null });

    // zetaHelper.js expects a canvas with this id, even when no office UI is shown.
    if (!document.getElementById("qtcanvas")) {
        const tuval = document.createElement("canvas");
        tuval.id = "qtcanvas";
        tuval.hidden = true;
        tuval.setAttribute("aria-hidden", "true");
        document.body.appendChild(tuval);
    }

    // Served from /public as-is: the helper locates zeta.js and starts the worker from its own URL.
    const yardimciAdresi = new URL("/pdf-motoru/zetajs/zetaHelper.js", location.href).href;
    const { ZetaHelperMain } = (await import(/* webpackIgnore: true */ yardimciAdresi)) as {
        ZetaHelperMain: ZetaHelperMainSinifi;
    };
    const zhm = new ZetaHelperMain(new URL("/pdf-motoru/office-thread.js", location.href).href, {
        threadJsType: "module",
        wasmPkg: `url:${MOTOR_ADRESI}`,
        blockPageScroll: false,
    });

    zhm.Module.setStatus = (metin: string) => {
        const eslesme = metin.match(/\((\d+)\/(\d+)\)/);
        if (eslesme) {
            durumuBildir({ asama: "indiriliyor", oran: Number(eslesme[1]) / Number(eslesme[2]) });
        } else if (metin.startsWith("Running")) {
            durumuBildir({ asama: "baslatiliyor" });
        }
    };
    // The engine logs Qt and LibreOffice internals; keep them out of the error console.
    // An abort also arrives here, which is how a crash is noticed.
    zhm.Module.print = motorKaydi;
    zhm.Module.printErr = motorKaydi;

    // The two large files come from the browser's own store after the first
    // visit (see motorOnbellegi.ts); without one the engine downloads them itself.
    const [dosyalar, yaziTipleri] = await Promise.all([
        motorDosyalariniHazirla(
            MOTOR_ADRESI,
            (oran) => durumuBildir({ asama: "indiriliyor", oran }),
            YUKLEME_SURESI_SINIRI,
        ),
        ekYaziTipleriniGetir(),
    ]);

    // Runs after soffice.js has set up its file system and before LibreOffice
    // starts, so our settings and fonts are read with the engine's own. It runs
    // before the engine's own files are unpacked, so the folders are made here.
    zhm.Module.preRun = [
        () => {
            const fs = (window as unknown as { FS: EmscriptenFS }).FS;
            fs.mkdirTree(KAYIT_DIZINI);
            fs.writeFile(`${KAYIT_DIZINI}/aletkutusu-ayarlar.xcd`, motorAyarlari());
            fs.mkdirTree(YAZI_TIPI_DIZINI);
            for (const { ad, veri } of yaziTipleri) fs.writeFile(`${YAZI_TIPI_DIZINI}/${ad}`, veri);
        },
    ];

    if (dosyalar) {
        durumuBildir({ asama: "baslatiliyor" });
        zhm.Module.getPreloadedPackage = () => dosyalar.data;
        zhm.Module.instantiateWasm = (baglantilar, teslimEt) => {
            wasmiDerle(dosyalar.wasm, baglantilar).then(
                ({ instance, module }) => teslimEt(instance, module),
                (hata: unknown) => {
                    // A damaged cached copy would fail the same way on every visit;
                    // running out of memory (RangeError) says nothing about the copy.
                    if (!(hata instanceof RangeError)) void motorOnbelleginiSil();
                    motorCoktu(`Aborted(wasm: ${String(hata)})`);
                },
            );
            // An empty object tells Emscripten the instance arrives later.
            return {};
        };
    }

    return new Promise<OfisMotoru>((coz, reddet) => {
        const zamanlayici = window.setTimeout(
            () => reddet(new Error("Dönüştürme motoru zamanında yüklenemedi.")),
            YUKLEME_SURESI_SINIRI,
        );
        cokmeDinleyicileri.add(() => {
            window.clearTimeout(zamanlayici);
            reddet(new Error(MOTOR_DURDU));
        });
        zhm.start(() => {
            zhm.thrPort.onmessage = (event: MessageEvent<IsParcacigiCevabi>) => {
                if (event.data.cmd !== "start") return;
                window.clearTimeout(zamanlayici);
                coz(new OfisMotoru(zhm));
            };
        });
        // start() has just appended soffice.js; report a failed download instead of waiting.
        const betik = [...document.scripts].find((s) => s.src === `${MOTOR_ADRESI}soffice.js`);
        betik?.addEventListener("error", () => {
            window.clearTimeout(zamanlayici);
            reddet(new Error("Dönüştürme motoru indirilemedi. İnternet bağlantınızı kontrol edin."));
        });
    });
}

/**
 * Loads the engine once per page. A failed start cannot be retried in the same
 * page (the engine's globals stay behind), so the error asks for a reload.
 */
export function ofisMotorunuYukle(): Promise<OfisMotoru> {
    motorSozu ??= baslat().then(
        (motor) => {
            durumuBildir({ asama: "hazir" });
            return motor;
        },
        (hata: unknown) => {
            // A crash has already reported its own state.
            if (!cokmeNedeni) {
                durumuBildir({ asama: "hata", mesaj: hata instanceof Error ? hata.message : String(hata) });
            }
            throw hata;
        },
    );
    return motorSozu;
}
