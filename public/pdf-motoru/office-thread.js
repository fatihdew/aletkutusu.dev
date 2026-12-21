// Runs inside the LibreOffice (ZetaOffice) web worker. Loaded by ZetaHelperMain as an ES module.
// Receives {cmd: "convert", id, from, to, filter?} and replies with "converted" or "error".
// The input and output files live in the WASM file system, written and read by the main thread.

import { ZetaHelperThread } from "./zetajs/zetaHelper.js";

const zHT = new ZetaHelperThread();
const zetajs = zHT.zetajs;
const css = zHT.css;

const ozellik = (Name, Value) => new css.beans.PropertyValue({ Name, Value });

// LibreOffice needs the export filter that matches the application that opened the file.
const PDF_FILTRELERI = [
    ["com.sun.star.presentation.PresentationDocument", "impress_pdf_Export"],
    ["com.sun.star.sheet.SpreadsheetDocument", "calc_pdf_Export"],
    ["com.sun.star.drawing.DrawingDocument", "draw_pdf_Export"],
    ["com.sun.star.text.WebDocument", "writer_web_pdf_Export"],
    ["com.sun.star.text.TextDocument", "writer_pdf_Export"],
];

function pdfFiltresi(model) {
    for (const [servis, filtre] of PDF_FILTRELERI) {
        if (model.supportsService(servis)) return filtre;
    }
    return "writer_pdf_Export";
}

const SUNUM = "com.sun.star.presentation.PresentationDocument";
/** Import filter of PowerPoint 97-2003 files; its template and show variants add a suffix. */
const ESKI_POWERPOINT = "MS PowerPoint 97";
/**
 * How far text may run past its box (1/100 mm, 3 mm) before it is moved.
 * PowerPoint itself lets a one-line title overflow its box by a few points;
 * a line added by a wider replacement font is well beyond this.
 */
const TASMA_PAYI = 300;

/** The import filter LibreOffice picked for the document, e.g. "MS PowerPoint 97". */
function acilisFiltresi(model) {
    for (const arg of model.getArgs()) {
        if (arg.Name === "FilterName") return String(arg.Value?.val ?? arg.Value);
    }
    return "";
}

/**
 * Makes slide text sit where PowerPoint puts it.
 *
 * Old .ppt files: LibreOffice turns on "shrink text to fit the box" for many
 * text boxes, but PowerPoint draws that text at full size and lets it run past
 * the box (checked against PowerPoint: none of the boxes that LibreOffice
 * shrank in a test deck had autofit on). A few lines meant to run out of a
 * small box would otherwise shrink to an unreadable size. The setting is
 * turned off for these files only; in .pptx it is real.
 *
 * Any file: a text box that is centred or bottom-aligned grows upward when its
 * text does not fit (most often because a missing font was replaced by a wider
 * one), and a title then runs off the top of the slide. Such text is started at
 * the top of its box instead, so it only runs downward; what passes the
 * slide's lower edge is cut off by the page. Text that fits is left as it is.
 */
function slaytMetinleriniDuzelt(sekiller, eskiPowerPoint) {
    const { TOP } = css.drawing.TextVerticalAdjust;
    const { AUTOFIT, NONE } = css.drawing.TextFitToSizeType;
    for (let i = 0; i < sekiller.getCount(); i++) {
        const sekil = sekiller.getByIndex(i);
        try {
            if (sekil.supportsService("com.sun.star.drawing.GroupShape")) {
                slaytMetinleriniDuzelt(sekil, eskiPowerPoint);
                continue;
            }
            if (!sekil.supportsService("com.sun.star.drawing.Text") || !sekil.getString()) continue;
            if (eskiPowerPoint && sekil.getPropertyValue("TextFitToSize") === AUTOFIT) {
                sekil.setPropertyValue("TextFitToSize", NONE);
            }

            // Boxes that already grow keep their size; a turned box would move when resized.
            if (sekil.getPropertyValue("TextAutoGrowHeight") || sekil.getPropertyValue("RotateAngle") !== 0) continue;
            if (sekil.getPropertyValue("TextVerticalAdjust") === TOP) continue;
            // Text that shrinks or stretches to its box does not run out of it.
            if (sekil.getPropertyValue("TextFitToSize") !== NONE) continue;

            // Letting the box fit its text for a moment tells how tall the text is.
            const konum = sekil.getPosition();
            const boyut = sekil.getSize();
            sekil.setPropertyValue("TextAutoGrowHeight", true);
            const gereken = sekil.getSize().Height;
            sekil.setPropertyValue("TextAutoGrowHeight", false);
            sekil.setSize(boyut);
            sekil.setPosition(konum);

            if (gereken - boyut.Height > TASMA_PAYI) sekil.setPropertyValue("TextVerticalAdjust", TOP);
        } catch {
            // A shape without these properties is left as it is.
        }
    }
}

/**
 * Opens the document, read-only and without a window. A document LibreOffice
 * thinks is damaged is opened again in its repair mode, which desktop
 * LibreOffice offers in a "repair the file?" dialog; here nobody could answer
 * it, so the load just failed. Some programs write packages LibreOffice rejects
 * though their content is sound: WPS Office stores pictures uncompressed but
 * marks them as having their sizes after the data (a zip data descriptor).
 * Files that open normally never reach the second try.
 */
function belgeyiAc(yol) {
    const ozellikler = [ozellik("Hidden", true), ozellik("ReadOnly", true)];
    let ilkHata;
    try {
        const model = zHT.desktop.loadComponentFromURL("file://" + yol, "_blank", 0, ozellikler);
        if (model) return model;
    } catch (hata) {
        ilkHata = hata;
    }
    try {
        const model = zHT.desktop.loadComponentFromURL("file://" + yol, "_blank", 0, [
            ...ozellikler,
            ozellik("RepairPackage", true),
        ]);
        if (model) {
            console.debug("[LibreOffice] belge onarım kipinde açıldı");
            return model;
        }
    } catch {
        // The first failure says more about the file than this one.
    }
    throw ilkHata ?? new Error("Belge açılamadı.");
}

function hataMesaji(hata) {
    try {
        const istisna = zetajs.catchUnoException(hata);
        if (istisna?.Message) return String(istisna.Message);
    } catch {
        // Not a UNO exception.
    }
    return String(hata?.message ?? hata);
}

zHT.thrPort.onmessage = (event) => {
    const { cmd, id, from, to, filter } = event.data;
    if (cmd !== "convert") return;

    let model;
    try {
        model = belgeyiAc(from);
        if (model.supportsService(SUNUM)) {
            const eskiPowerPoint = acilisFiltresi(model).startsWith(ESKI_POWERPOINT);
            const slaytlar = model.getDrawPages();
            for (let i = 0; i < slaytlar.getCount(); i++) {
                slaytMetinleriniDuzelt(slaytlar.getByIndex(i), eskiPowerPoint);
            }
        }
        const kullanilanFiltre = filter || pdfFiltresi(model);
        model.storeToURL("file://" + to, [
            ozellik("Overwrite", true),
            ozellik("FilterName", kullanilanFiltre),
        ]);
        zetajs.mainPort.postMessage({ cmd: "converted", id, filter: kullanilanFiltre });
    } catch (hata) {
        zetajs.mainPort.postMessage({ cmd: "error", id, message: hataMesaji(hata) });
    } finally {
        try {
            model?.close(true);
        } catch {
            // Closing a half-loaded document can fail; the next load replaces it anyway.
        }
    }
};

zHT.thrPort.postMessage({ cmd: "start" });
