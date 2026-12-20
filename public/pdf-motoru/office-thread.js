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
        model = zHT.desktop.loadComponentFromURL("file://" + from, "_blank", 0, [
            ozellik("Hidden", true),
            ozellik("ReadOnly", true),
        ]);
        if (!model) throw new Error("Belge açılamadı.");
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
