import type { Izgara, Parca } from "./geometri";

/** Önizlemelerde kullanılan en uzun kenar; büyük görseller bu boyuta küçültülür. */
const ONIZLEME_SINIRI = 2400;

export interface Kaynak {
    /** Dışa aktarmada kullanılan tam çözünürlüklü görsel. */
    gorsel: CanvasImageSource;
    /** Ekrandaki çizimler için küçültülmüş kopya. */
    onizleme: CanvasImageSource;
    /** onizleme genişliği / gorsel genişliği */
    onizlemeOrani: number;
    w: number;
    h: number;
    ad: string;
    ornek: boolean;
}

export function kaynakOlustur(
    gorsel: CanvasImageSource,
    w: number,
    h: number,
    ad: string,
    ornek: boolean
): Kaynak {
    const oran = Math.min(1, ONIZLEME_SINIRI / Math.max(w, h));
    if (oran === 1) return { gorsel, onizleme: gorsel, onizlemeOrani: 1, w, h, ad, ornek };

    const onizleme = document.createElement("canvas");
    onizleme.width = Math.round(w * oran);
    onizleme.height = Math.round(h * oran);
    const context = onizleme.getContext("2d");
    if (context) {
        context.imageSmoothingQuality = "high";
        context.drawImage(gorsel, 0, 0, onizleme.width, onizleme.height);
    }
    return { gorsel, onizleme, onizlemeOrani: onizleme.width / w, w, h, ad, ornek };
}

/** Bir parçayı verilen canvas'a çizer. profilKirpmasi: Instagram profil ızgarasındaki gibi ortadan 3:4 kırpar. */
export function parcaCiz(
    canvas: HTMLCanvasElement,
    kaynak: Kaynak,
    izgara: Izgara,
    parca: Parca,
    genislik: number,
    yukseklik: number,
    profilKirpmasi = false
) {
    canvas.width = genislik;
    canvas.height = yukseklik;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.imageSmoothingQuality = "high";

    let sx = parca.x;
    let sy = parca.y;
    let sw = izgara.pw;
    let sh = izgara.ph;
    if (profilKirpmasi) {
        if (sw / sh > 0.75) {
            const yeni = sh * 0.75;
            sx += (sw - yeni) / 2;
            sw = yeni;
        } else {
            const yeni = sw / 0.75;
            sy += (sh - yeni) / 2;
            sh = yeni;
        }
    }
    const f = kaynak.onizlemeOrani;
    context.drawImage(kaynak.onizleme, sx * f, sy * f, sw * f, sh * f, 0, 0, genislik, yukseklik);
}

/** İlk açılışta gösterilen 3240 × 1440 px'lik örnek manzara. */
export function ornekKaynakOlustur(): Kaynak {
    const w = 3240;
    const h = 1440;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const context = canvas.getContext("2d");
    if (context) {
        const gokyuzu = context.createLinearGradient(0, 0, 0, 1100);
        gokyuzu.addColorStop(0, "#0f172a");
        gokyuzu.addColorStop(0.5, "#2563eb");
        gokyuzu.addColorStop(0.85, "#93c5fd");
        context.fillStyle = gokyuzu;
        context.fillRect(0, 0, w, h);

        context.fillStyle = "#dbeafe";
        context.beginPath();
        context.arc(2090, 640, 230, 0, Math.PI * 2);
        context.fill();

        const sirt = (taban: number, genlik: number, faz: number, renk: string) => {
            context.fillStyle = renk;
            context.beginPath();
            context.moveTo(0, h);
            for (let x = 0; x <= w; x += 20) {
                context.lineTo(
                    x,
                    taban +
                        Math.sin(x / 330 + faz) * genlik +
                        Math.sin(x / 127 + faz * 2.3) * genlik * 0.35
                );
            }
            context.lineTo(w, h);
            context.fill();
        };
        sirt(850, 150, 1.2, "#3b82f6");
        sirt(1010, 120, 3.6, "#1d4ed8");
        sirt(1180, 90, 5.1, "#1e3a8a");
        sirt(1330, 50, 0.4, "#0f172a");
    }
    return kaynakOlustur(canvas, w, h, "ornek", true);
}
