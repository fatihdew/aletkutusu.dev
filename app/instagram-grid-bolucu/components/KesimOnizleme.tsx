"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Dispatch, KeyboardEvent, PointerEvent, SetStateAction } from "react";
import { Upload } from "lucide-react";
import {
    gecerli,
    izgaraHesapla,
    kesimMetni,
    konumla,
    koseyleBoyutla,
    olcekle,
    sinirla,
    type Izgara,
    type IzgaraAyarlari,
    type KoseTutmasi,
} from "../lib/geometri";
import type { Kaynak } from "../lib/gorsel";

interface Nokta {
    x: number;
    y: number;
}

/** Görsel pikselinden ekran pikseline dönüşüm. */
interface Gorunum {
    olcek: number;
    sol: number;
    ust: number;
}

type Hareket =
    | { tur: "tasima"; baslangic: Nokta; x: number; y: number }
    | { tur: "boyutlama"; tutma: KoseTutmasi }
    | { tur: "kistirma"; mesafe: number; olcek: number };

/** [köşe x, köşe y, içeri yön x, içeri yön y] */
type Kose = [number, number, number, number];

const koseler = (izgara: Izgara): Kose[] => [
    [izgara.x, izgara.y, 1, 1],
    [izgara.x + izgara.gw, izgara.y, -1, 1],
    [izgara.x, izgara.y + izgara.gh, 1, -1],
    [izgara.x + izgara.gw, izgara.y + izgara.gh, -1, -1],
];

const OK_TUSLARI: Record<string, [number, number]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
};

const MAVI = "#2563eb";
const ACIK_MAVI = "#60a5fa";
const KOYU = "15, 23, 42";

function sahneyiCiz(
    canvas: HTMLCanvasElement,
    kaynak: Kaynak,
    izgara: Izgara,
    cssGenislik: number,
    pencereYuksekligi: number
): Gorunum {
    const sol = izgara.satir > 1 ? 42 : 2;
    const ust = 30;
    const sag = 2;
    const alt = 2;
    // Görselin tamamı ekrana sığsın.
    const olcek = Math.min(
        (cssGenislik - sol - sag) / kaynak.w,
        sinirla(pencereYuksekligi * 0.65, 260, 620) / kaynak.h
    );
    const gorselW = kaynak.w * olcek;
    const gorselH = kaynak.h * olcek;
    const ox = sol + Math.max(0, (cssGenislik - sol - sag - gorselW) / 2);
    const cssYukseklik = gorselH + ust + alt;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(cssGenislik * dpr);
    canvas.height = Math.round(cssYukseklik * dpr);
    canvas.style.height = `${cssYukseklik}px`;

    const gorunum = { olcek, sol: ox, ust };
    const c = canvas.getContext("2d");
    if (!c) return gorunum;
    c.scale(dpr, dpr);
    c.imageSmoothingQuality = "high";
    c.drawImage(kaynak.onizleme, ox, ust, gorselW, gorselH);
    if (!gecerli(izgara)) return gorunum;

    const X = (v: number) => ox + v * olcek;
    const Y = (v: number) => ust + v * olcek;
    const yazi = getComputedStyle(canvas).fontFamily;

    // Izgaranın dışında kalan alan karartılır.
    c.fillStyle = `rgba(${KOYU}, 0.68)`;
    c.beginPath();
    c.rect(ox, ust, gorselW, gorselH);
    c.rect(X(izgara.x), Y(izgara.y), izgara.gw * olcek, izgara.gh * olcek);
    c.fill("evenodd");

    const cizgi = (x1: number, y1: number, x2: number, y2: number) => {
        c.beginPath();
        c.moveTo(x1, y1);
        c.lineTo(x2, y2);
        c.setLineDash([]);
        c.strokeStyle = `rgba(${KOYU}, 0.75)`;
        c.lineWidth = 4;
        c.stroke();
        c.setLineDash([9, 5]);
        c.strokeStyle = "#ffffff";
        c.lineWidth = 2;
        c.stroke();
        c.setLineDash([]);
    };
    for (let i = 1; i < izgara.sutun; i++) {
        const x = X(izgara.x + i * izgara.pw);
        cizgi(x, Y(izgara.y), x, Y(izgara.y + izgara.gh));
    }
    for (let j = 1; j < izgara.satir; j++) {
        const y = Y(izgara.y + j * izgara.ph);
        cizgi(X(izgara.x), y, X(izgara.x + izgara.gw), y);
    }
    const kenar = c.createLinearGradient(
        X(izgara.x),
        Y(izgara.y),
        X(izgara.x + izgara.gw),
        Y(izgara.y + izgara.gh)
    );
    kenar.addColorStop(0, MAVI);
    kenar.addColorStop(1, ACIK_MAVI);
    c.strokeStyle = kenar;
    c.lineWidth = 2;
    c.strokeRect(X(izgara.x) + 1, Y(izgara.y) + 1, izgara.gw * olcek - 2, izgara.gh * olcek - 2);

    // Paylaşım sırası rozetleri
    const yaricap = Math.max(8, Math.min(16, Math.min(izgara.pw, izgara.ph) * olcek * 0.16));
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `700 ${yaricap * 1.15}px ${yazi}`;
    for (const parca of izgara.parcalar) {
        const bx = X(parca.x) + yaricap + 10;
        const by = Y(parca.y) + yaricap + 10;
        const dolgu = c.createLinearGradient(bx - yaricap, by - yaricap, bx + yaricap, by + yaricap);
        dolgu.addColorStop(0, MAVI);
        dolgu.addColorStop(1, "#3b82f6");
        c.beginPath();
        c.arc(bx, by, yaricap, 0, Math.PI * 2);
        c.fillStyle = dolgu;
        c.fill();
        c.strokeStyle = "rgba(255, 255, 255, 0.9)";
        c.lineWidth = 1.5;
        c.stroke();
        c.fillStyle = "#ffffff";
        c.fillText(String(parca.sira), bx, by + 1);
    }

    // Köşe tutamaçları
    const uzunluk = Math.max(8, Math.min(22, (izgara.gw * olcek) / 5, (izgara.gh * olcek) / 3));
    for (const [kx, ky, yonX, yonY] of koseler(izgara)) {
        const x = X(kx) - yonX * 3;
        const y = Y(ky) - yonY * 3;
        c.beginPath();
        c.moveTo(x + yonX * uzunluk, y);
        c.lineTo(x, y);
        c.lineTo(x, y + yonY * uzunluk);
        c.strokeStyle = `rgba(${KOYU}, 0.7)`;
        c.lineWidth = 8;
        c.lineCap = "square";
        c.stroke();
        c.strokeStyle = "#ffffff";
        c.lineWidth = 5;
        c.stroke();
    }

    // Cetvel: kesim yerleri (orijinal görsel pikseli)
    c.fillStyle = "rgba(100, 116, 139, 0.6)";
    for (let v = 0; v <= kaynak.w; v += Math.max(20, Math.round(kaynak.w / 80))) {
        c.fillRect(X(v), ust - 5, 1, 4);
    }
    c.font = `600 11px ${yazi}`;
    const etiket = (metin: string, mx: number, my: number) => {
        const w = c.measureText(metin).width + 8;
        const x = Math.max(w / 2, Math.min(cssGenislik - w / 2, mx));
        c.fillStyle = MAVI;
        c.beginPath();
        c.roundRect(x - w / 2, my - 9, w, 18, 6);
        c.fill();
        c.fillStyle = "#ffffff";
        c.fillText(metin, x, my + 1);
    };
    let sonX = -99;
    for (let i = 0; i <= izgara.sutun; i++) {
        const v = izgara.x + i * izgara.pw;
        const x = X(v);
        if (x - sonX < 38) continue;
        etiket(String(v), x, 13);
        sonX = x;
    }
    if (izgara.satir > 1) {
        let sonY = -99;
        for (let j = 0; j <= izgara.satir; j++) {
            const v = izgara.y + j * izgara.ph;
            const y = Math.max(ust + 9, Math.min(cssYukseklik - 10, Y(v)));
            if (y - sonY < 20) continue;
            etiket(String(v), ox - 22, y);
            sonY = y;
        }
    }

    return gorunum;
}

interface KesimOnizlemeProps {
    kaynak: Kaynak;
    ayarlar: IzgaraAyarlari;
    izgara: Izgara;
    setAyarlar: Dispatch<SetStateAction<IzgaraAyarlari>>;
    surukleniyor: boolean;
    onDosya: (dosya: File | undefined) => void;
}

export default function KesimOnizleme({
    kaynak,
    ayarlar,
    izgara,
    setAyarlar,
    surukleniyor,
    onDosya,
}: KesimOnizlemeProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const kutuRef = useRef<HTMLDivElement>(null);
    const girdiRef = useRef<HTMLInputElement>(null);
    const gorunumRef = useRef<Gorunum>({ olcek: 1, sol: 0, ust: 0 });
    const isaretciler = useRef(new Map<number, Nokta>());
    const hareket = useRef<Hareket | null>(null);
    const [alan, setAlan] = useState({ w: 0, h: 0 });
    const [yaziSurumu, setYaziSurumu] = useState(0);

    useEffect(() => {
        const kutu = kutuRef.current;
        if (!kutu) return;
        const olc = () =>
            setAlan((onceki) =>
                onceki.w === kutu.clientWidth && onceki.h === window.innerHeight
                    ? onceki
                    : { w: kutu.clientWidth, h: window.innerHeight }
            );
        const gozlemci = new ResizeObserver(olc);
        gozlemci.observe(kutu);
        window.addEventListener("resize", olc);
        // Yazı tipi yüklenince cetvel etiketleri doğru yazıyla yeniden çizilsin.
        document.fonts?.ready.then(() => setYaziSurumu((n) => n + 1));
        return () => {
            gozlemci.disconnect();
            window.removeEventListener("resize", olc);
        };
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || alan.w === 0) return;
        gorunumRef.current = sahneyiCiz(canvas, kaynak, izgara, canvas.clientWidth, alan.h);
    }, [kaynak, izgara, alan, yaziSurumu]);

    // Ctrl/⌘ + tekerlek veya dokunmatik yüzeyde iki parmakla boyutlandırma.
    // React'in tekerlek olayı pasif olduğu için sayfa yakınlaştırması ancak yerel dinleyiciyle engellenir.
    const tekerlek = useEffectEvent((olay: WheelEvent) => {
        if (!olay.ctrlKey && !olay.metaKey) return;
        olay.preventDefault();
        const carpan = Math.exp(-sinirla(olay.deltaY, -60, 60) * 0.004);
        setAyarlar((a) => olcekle(kaynak, a, a.olcek * carpan));
    });
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const dinleyici = (olay: WheelEvent) => tekerlek(olay);
        canvas.addEventListener("wheel", dinleyici, { passive: false });
        return () => canvas.removeEventListener("wheel", dinleyici);
    }, []);

    const yerel = (olay: PointerEvent<HTMLCanvasElement>): Nokta => {
        const kutu = olay.currentTarget.getBoundingClientRect();
        return { x: olay.clientX - kutu.left, y: olay.clientY - kutu.top };
    };
    const gorsele = (nokta: Nokta): Nokta => {
        const g = gorunumRef.current;
        return { x: (nokta.x - g.sol) / g.olcek, y: (nokta.y - g.ust) / g.olcek };
    };
    const ikiParmakArasi = () => {
        const [a, b] = Array.from(isaretciler.current.values());
        return Math.hypot(a.x - b.x, a.y - b.y);
    };
    function koseBul(nokta: Nokta, erisim: number): Kose | null {
        const g = gorunumRef.current;
        let enYakin: Kose | null = null;
        let enKisa = erisim;
        for (const kose of koseler(izgara)) {
            const mesafe = Math.hypot(
                nokta.x - (g.sol + kose[0] * g.olcek),
                nokta.y - (g.ust + kose[1] * g.olcek)
            );
            if (mesafe <= enKisa) {
                enYakin = kose;
                enKisa = mesafe;
            }
        }
        return enYakin;
    }

    function basildi(olay: PointerEvent<HTMLCanvasElement>) {
        if (olay.button > 0 || !gecerli(izgara)) return;
        const nokta = yerel(olay);
        isaretciler.current.set(olay.pointerId, nokta);
        try {
            olay.currentTarget.setPointerCapture(olay.pointerId);
        } catch {
            // İşaretçi yakalanamazsa sürükleme yine çalışır.
        }

        if (isaretciler.current.size === 2) {
            hareket.current = { tur: "kistirma", mesafe: ikiParmakArasi() || 1, olcek: ayarlar.olcek };
            return;
        }

        const g = gorsele(nokta);
        const kose = koseBul(nokta, olay.pointerType === "touch" ? 32 : 20);
        if (kose) {
            const [kx, ky, yonX, yonY] = kose;
            hareket.current = {
                tur: "boyutlama",
                tutma: {
                    yonX,
                    yonY,
                    sabitX: yonX > 0 ? izgara.x + izgara.gw : izgara.x,
                    sabitY: yonY > 0 ? izgara.y + izgara.gh : izgara.y,
                    farkX: kx - g.x,
                    farkY: ky - g.y,
                },
            };
            return;
        }

        let { x, y } = izgara;
        const icinde =
            g.x >= izgara.x && g.x <= izgara.x + izgara.gw && g.y >= izgara.y && g.y <= izgara.y + izgara.gh;
        if (!icinde) {
            // Izgaranın dışına basılırsa ızgara o noktaya ortalanır.
            const yeni = konumla(kaynak, ayarlar, g.x - izgara.gw / 2, g.y - izgara.gh / 2);
            setAyarlar(yeni);
            ({ x, y } = izgaraHesapla(kaynak, yeni));
        }
        hareket.current = { tur: "tasima", baslangic: g, x, y };
    }

    function hareketEtti(olay: PointerEvent<HTMLCanvasElement>) {
        const nokta = yerel(olay);
        if (!isaretciler.current.has(olay.pointerId)) {
            if (olay.pointerType === "mouse") {
                const kose = koseBul(nokta, 20);
                olay.currentTarget.style.cursor = kose
                    ? kose[2] === kose[3]
                        ? "nwse-resize"
                        : "nesw-resize"
                    : "move";
            }
            return;
        }
        isaretciler.current.set(olay.pointerId, nokta);
        const h = hareket.current;
        if (!h) return;

        if (h.tur === "kistirma") {
            if (isaretciler.current.size >= 2) {
                const olcek = (h.olcek * ikiParmakArasi()) / h.mesafe;
                setAyarlar((a) => olcekle(kaynak, a, olcek));
            }
            return;
        }
        const g = gorsele(nokta);
        if (h.tur === "tasima") {
            setAyarlar((a) => konumla(kaynak, a, h.x + g.x - h.baslangic.x, h.y + g.y - h.baslangic.y));
            return;
        }
        setAyarlar((a) => koseyleBoyutla(kaynak, a, h.tutma, g));
    }

    function birakildi(olay: PointerEvent<HTMLCanvasElement>) {
        if (isaretciler.current.delete(olay.pointerId)) hareket.current = null;
    }

    function tusaBasildi(olay: KeyboardEvent<HTMLCanvasElement>) {
        if (["+", "=", "-"].includes(olay.key) && !olay.ctrlKey && !olay.metaKey) {
            olay.preventDefault();
            const fark = olay.key === "-" ? -0.02 : 0.02;
            setAyarlar((a) => olcekle(kaynak, a, a.olcek + fark));
            return;
        }
        const yon = OK_TUSLARI[olay.key];
        if (!yon) return;
        olay.preventDefault();
        const adim = Math.max(1, Math.round(kaynak.w / 500)) * (olay.shiftKey ? 10 : 1);
        setAyarlar((a) => {
            const g = izgaraHesapla(kaynak, a);
            return konumla(kaynak, a, g.x + yon[0] * adim, g.y + yon[1] * adim);
        });
    }

    return (
        <section className="ig-panel ig-stage" aria-label="Kesim önizlemesi">
            <div className="ig-stage-bar">
                <div className="ig-file-info">
                    {kaynak.ornek ? (
                        <span className="badge badge-category">Örnek görsel</span>
                    ) : (
                        <strong>{kaynak.ad}</strong>
                    )}
                    <span>
                        {kaynak.w} × {kaynak.h} px
                    </span>
                </div>
                <button
                    type="button"
                    className="btn btn-primary ig-upload"
                    onClick={() => girdiRef.current?.click()}
                >
                    <Upload size={18} aria-hidden="true" />
                    {kaynak.ornek ? "Görsel yükle" : "Başka görsel yükle"}
                </button>
                <input
                    ref={girdiRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(olay) => {
                        onDosya(olay.target.files?.[0]);
                        olay.target.value = "";
                    }}
                />
            </div>

            <div ref={kutuRef} className={`ig-canvas-box ${surukleniyor ? "is-over" : ""}`}>
                <canvas
                    ref={canvasRef}
                    className="ig-stage-canvas"
                    tabIndex={0}
                    aria-label="Kesim ızgarası. Ok tuşlarıyla taşınır, artı ve eksi tuşlarıyla boyutlanır."
                    onPointerDown={basildi}
                    onPointerMove={hareketEtti}
                    onPointerUp={birakildi}
                    onPointerCancel={birakildi}
                    onLostPointerCapture={birakildi}
                    onKeyDown={tusaBasildi}
                />
            </div>

            {gecerli(izgara) && (
                <p className="ig-cuts" aria-live="polite">
                    {kesimMetni(kaynak, ayarlar, izgara)}
                </p>
            )}
            <p className="ig-hint">
                Izgarayı sürükleyerek taşıyın, beyaz köşelerinden çekerek boyutlandırın; en boy oranı
                korunur. Görseli bu alana sürükleyip bırakabilir veya yapıştırabilirsiniz.
            </p>
        </section>
    );
}
