export type BelgeTuru = "metin" | "sunum" | "tablo" | "cizim";
export type DosyaTuru = BelgeTuru | "gorsel";

/** Formats LibreOffice opens and exports to PDF, grouped for icons and the format list. */
export const BELGE_UZANTILARI: Record<BelgeTuru, string[]> = {
    metin: ["docx", "doc", "docm", "dotx", "odt", "rtf", "txt", "html", "htm"],
    sunum: ["pptx", "ppt", "pptm", "ppsx", "pps", "potx", "odp"],
    tablo: ["xlsx", "xls", "xlsm", "ods", "csv"],
    cizim: ["odg"],
};

/** Formats converted with pdf-lib in the page itself, without LibreOffice. */
export const GORSEL_UZANTILARI = ["jpg", "jpeg", "jfif", "png", "webp", "gif", "bmp", "avif", "svg"];

export const KABUL_EDILENLER = [
    ...Object.values(BELGE_UZANTILARI).flat(),
    ...GORSEL_UZANTILARI,
]
    .map((u) => `.${u}`)
    .join(",");

export function uzanti(ad: string): string {
    const nokta = ad.lastIndexOf(".");
    return nokta > 0 ? ad.slice(nokta + 1).toLocaleLowerCase("en") : "";
}

export function dosyaTuru(ad: string): DosyaTuru | null {
    const u = uzanti(ad);
    if (GORSEL_UZANTILARI.includes(u)) return "gorsel";
    for (const [tur, liste] of Object.entries(BELGE_UZANTILARI) as [BelgeTuru, string[]][]) {
        if (liste.includes(u)) return tur;
    }
    return null;
}

/** "rapor.final.docx" → "rapor.final.pdf" */
export function pdfAdi(ad: string): string {
    const nokta = ad.lastIndexOf(".");
    return `${nokta > 0 ? ad.slice(0, nokta) : ad}.pdf`;
}

const BOYUT = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });

export function boyutYaz(bayt: number): string {
    if (bayt < 1024) return `${bayt} B`;
    if (bayt < 1024 * 1024) return `${BOYUT.format(bayt / 1024)} KB`;
    return `${BOYUT.format(bayt / (1024 * 1024))} MB`;
}
