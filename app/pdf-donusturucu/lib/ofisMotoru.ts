/**
 * Loads LibreOffice (ZetaOffice, compiled to WebAssembly) in the browser and
 * converts office documents to PDF with it. Files never leave the device: they
 * are written into the engine's in-memory file system and read back from it.
 *
 * The engine needs a cross-origin isolated page (SharedArrayBuffer for its
 * threads); next.config.ts sends the headers for /pdf-donusturucu.
 */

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
];

const KAYIT_DIZINI = "/instdir/share/registry";

const xmlKacir = (metin: string) =>
    metin.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/**
 * The mappings above as a configuration layer for LibreOffice's font replacement
 * table (Tools › Options › Fonts), which applies to PDF export as well.
 */
function yaziTipiAyarlari(): string {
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
    | { asama: "hata"; mesaj: string };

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

function durumuBildir(yeni: MotorDurumu) {
    durum = yeni;
    for (const dinleyici of dinleyiciler) dinleyici(yeni);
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
    private bekleyenler = new Map<string, (cevap: IsParcacigiCevabi) => void>();

    constructor(private zhm: ZetaHelperMain) {
        zhm.thrPort.onmessage = (event: MessageEvent<IsParcacigiCevabi>) => {
            const cevap = event.data;
            if (cevap.cmd !== "start") this.bekleyenler.get(cevap.id)?.(cevap);
        };
    }

    /**
     * Converts one file. Calls are queued because the engine handles one
     * document at a time; `basladi` runs when this file's turn comes.
     */
    donustur(dosya: File, basladi?: () => void): Promise<Uint8Array> {
        const sonuc = this.kuyruk.then(() => {
            basladi?.();
            return this.tekDonustur(dosya);
        });
        this.kuyruk = sonuc.catch(() => undefined);
        return sonuc;
    }

    private async tekDonustur(dosya: File): Promise<Uint8Array> {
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
                this.bekleyenler.set(id, (c) => {
                    window.clearTimeout(zamanlayici);
                    coz(c);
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
            return new Uint8Array(fs.readFile(cikti));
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
    zhm.Module.print = (metin) => console.debug("[LibreOffice]", metin);
    zhm.Module.printErr = (metin) => console.debug("[LibreOffice]", metin);
    // Runs after soffice.js has set up its file system and before LibreOffice
    // starts, so the font replacement table is read with the rest of the configuration.
    zhm.Module.preRun = [
        () => {
            const fs = (window as unknown as { FS: EmscriptenFS }).FS;
            fs.mkdirTree(KAYIT_DIZINI);
            fs.writeFile(`${KAYIT_DIZINI}/aletkutusu-yazi-tipleri.xcd`, yaziTipiAyarlari());
        },
    ];

    return new Promise<OfisMotoru>((coz, reddet) => {
        const zamanlayici = window.setTimeout(
            () => reddet(new Error("Dönüştürme motoru zamanında yüklenemedi.")),
            YUKLEME_SURESI_SINIRI,
        );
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
            const mesaj = hata instanceof Error ? hata.message : String(hata);
            durumuBildir({ asama: "hata", mesaj });
            throw hata;
        },
    );
    return motorSozu;
}
