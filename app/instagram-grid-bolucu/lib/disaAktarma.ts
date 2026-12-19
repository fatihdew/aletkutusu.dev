import type { Boyut, DosyaTuru, Izgara, IzgaraAyarlari, Parca } from "./geometri";
import type { Kaynak } from "./gorsel";

/** Bir parçayı tam çözünürlüklü görselden keserek dosyaya dönüştürür. */
export function parcaDosyasiOlustur(
    kaynak: Kaynak,
    izgara: Izgara,
    parca: Parca,
    boyut: Boyut,
    tur: DosyaTuru
): Promise<Blob> {
    let kaynakGorsel: CanvasImageSource = kaynak.gorsel;
    let sx = parca.x;
    let sy = parca.y;
    let sw = izgara.pw;
    let sh = izgara.ph;

    // Büyük küçültmelerde tek adımda küçültmek bulanıklaştırır; yarılayarak ilerle.
    while (sw > boyut.w * 2) {
        const yarim = document.createElement("canvas");
        yarim.width = Math.round(sw / 2);
        yarim.height = Math.round(sh / 2);
        const yarimContext = yarim.getContext("2d");
        if (!yarimContext) break;
        yarimContext.imageSmoothingQuality = "high";
        yarimContext.drawImage(kaynakGorsel, sx, sy, sw, sh, 0, 0, yarim.width, yarim.height);
        kaynakGorsel = yarim;
        sx = 0;
        sy = 0;
        sw = yarim.width;
        sh = yarim.height;
    }

    const canvas = document.createElement("canvas");
    canvas.width = boyut.w;
    canvas.height = boyut.h;
    const context = canvas.getContext("2d");
    if (!context) return Promise.reject(new Error("canvas"));
    context.imageSmoothingQuality = "high";
    if (tur === "jpg") {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, boyut.w, boyut.h);
    }
    context.drawImage(kaynakGorsel, sx, sy, sw, sh, 0, 0, boyut.w, boyut.h);

    return new Promise((tamam, hata) =>
        canvas.toBlob(
            (blob) => (blob ? tamam(blob) : hata(new Error("blob"))),
            tur === "jpg" ? "image/jpeg" : "image/png",
            0.95
        )
    );
}

const guvenliAd = (ad: string) => ad.replace(/[\\/:*?"<>|]+/g, "-").slice(0, 60) || "gorsel";

export const parcaDosyaAdi = (ad: string, parca: Parca, tur: DosyaTuru) =>
    `${guvenliAd(ad)}_${String(parca.sira).padStart(2, "0")}.${tur}`;

export const zipDosyaAdi = (ad: string, ayarlar: IzgaraAyarlari) =>
    `${guvenliAd(ad)}_${ayarlar.sutun}x${ayarlar.satir}.zip`;

export async function zipOlustur(dosyalar: { ad: string; icerik: Blob }[]): Promise<Blob> {
    // JSZip yalnızca ZIP istendiğinde yüklenir.
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    for (const dosya of dosyalar) zip.file(dosya.ad, dosya.icerik);
    return zip.generateAsync({ type: "blob" });
}

export function dosyayiIndir(blob: Blob, ad: string) {
    const url = URL.createObjectURL(blob);
    const baglanti = document.createElement("a");
    baglanti.href = url;
    baglanti.download = ad;
    document.body.append(baglanti);
    baglanti.click();
    baglanti.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
