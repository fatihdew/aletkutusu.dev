"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import {
    ArrowLeft,
    ArrowRight,
    CircleAlert,
    CircleCheck,
    Download,
    FileArchive,
    FileSpreadsheet,
    FileText,
    FileType,
    Images,
    LoaderCircle,
    Presentation,
    RotateCcw,
    ShieldCheck,
    Trash2,
    Upload,
    X,
    type LucideIcon,
} from "lucide-react";
import {
    KABUL_EDILENLER,
    boyutYaz,
    dosyaTuru,
    pdfAdi,
    type BelgeTuru,
} from "../lib/dosyaTurleri";
import {
    motorDurumu,
    motorDurumunuIzle,
    ofisMotorunuYukle,
    type MotorDurumu,
} from "../lib/ofisMotoru";
import {
    gorsellerdenPdf,
    sayfaSayisi,
    type GorselPdfSecenekleri,
    type KenarBoslugu,
    type SayfaBoyutu,
} from "../lib/gorselPdf";

interface BelgeOgesi {
    id: string;
    dosya: File;
    tur: BelgeTuru;
    durum: "bekliyor" | "donusturuluyor" | "hazir" | "hata";
    pdf?: Blob;
    sayfa?: number | null;
    hata?: string;
    /** Pictures scaled down so the document fit in the engine's memory. */
    kucultulenGorsel?: number;
}

interface GorselOgesi {
    id: string;
    dosya: File;
    url: string;
}

interface GorselSonucu {
    id: string;
    ad: string;
    pdf: Blob;
    sayfa: number;
}

const BELGE_IKONLARI: Record<BelgeTuru, LucideIcon> = {
    metin: FileText,
    sunum: Presentation,
    tablo: FileSpreadsheet,
    cizim: FileType,
};

const BICIM_GRUPLARI: { ad: string; ikon: LucideIcon; bicimler: string }[] = [
    { ad: "Word ve metin", ikon: FileText, bicimler: "DOCX, DOC, ODT, RTF, TXT, HTML" },
    { ad: "PowerPoint", ikon: Presentation, bicimler: "PPTX, PPT, PPSX, ODP" },
    { ad: "Excel", ikon: FileSpreadsheet, bicimler: "XLSX, XLS, ODS, CSV" },
    { ad: "Görsel", ikon: Images, bicimler: "JPG, PNG, WEBP, GIF, BMP, AVIF, SVG" },
];

const SAYFA_SECENEKLERI: { kod: SayfaBoyutu; ad: string }[] = [
    { kod: "a4", ad: "A4" },
    { kod: "letter", ad: "Letter" },
    { kod: "gorsel", ad: "Görsel boyutunda" },
];

const KENAR_SECENEKLERI: { kod: KenarBoslugu; ad: string }[] = [
    { kod: "yok", ad: "Yok" },
    { kod: "dar", ad: "Dar" },
    { kod: "normal", ad: "Normal" },
];

const YALITIM_ANAHTARI = "aletkutusu:pdf-yalitim-yenilendi";
const PDF_TURU = "application/pdf";

let sayac = 0;
const yeniId = () => `${Date.now().toString(36)}-${++sayac}`;

function indir(blob: Blob, ad: string) {
    const url = URL.createObjectURL(blob);
    const baglanti = document.createElement("a");
    baglanti.href = url;
    baglanti.download = ad;
    baglanti.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function hataMetni(hata: unknown): string {
    return hata instanceof Error ? hata.message : String(hata);
}

function sayfaMetni(sayfa: number | null | undefined): string {
    return sayfa ? `${sayfa} sayfa` : "";
}

export default function PdfDonusturucu() {
    const [belgeler, setBelgeler] = useState<BelgeOgesi[]>([]);
    const [gorseller, setGorseller] = useState<GorselOgesi[]>([]);
    const [gorselSonuclari, setGorselSonuclari] = useState<GorselSonucu[]>([]);
    const [secenek, setSecenek] = useState<GorselPdfSecenekleri>({ sayfa: "a4", kenar: "dar" });
    const [birlestir, setBirlestir] = useState(true);
    const [gorselIsleniyor, setGorselIsleniyor] = useState(false);
    const [gorselHatasi, setGorselHatasi] = useState("");
    const [motor, setMotor] = useState<MotorDurumu>(motorDurumu);
    const [yalitimYok, setYalitimYok] = useState(false);
    const [reddedilenler, setReddedilenler] = useState<string[]>([]);
    const [surukleniyor, setSurukleniyor] = useState(false);
    const [zipHazirlaniyor, setZipHazirlaniyor] = useState(false);
    const girdiRef = useRef<HTMLInputElement>(null);
    const onizlemeAdresleri = useRef(new Set<string>());

    useEffect(() => motorDurumunuIzle(setMotor), []);

    // The engine needs this page's cross-origin isolation headers, which a
    // client-side navigation skips. Reload once to get them.
    useEffect(() => {
        try {
            if (window.crossOriginIsolated) {
                sessionStorage.removeItem(YALITIM_ANAHTARI);
                return;
            }
            if (!sessionStorage.getItem(YALITIM_ANAHTARI)) {
                sessionStorage.setItem(YALITIM_ANAHTARI, "1");
                window.location.reload();
                return;
            }
        } catch {
            // sessionStorage blocked: fall through to the warning.
        }
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setYalitimYok(true);
    }, []);

    useEffect(() => {
        const adresler = onizlemeAdresleri.current;
        return () => {
            for (const url of adresler) URL.revokeObjectURL(url);
        };
    }, []);

    function belgeyiGuncelle(id: string, degisiklik: Partial<BelgeOgesi>) {
        setBelgeler((liste) => liste.map((b) => (b.id === id ? { ...b, ...degisiklik } : b)));
    }

    async function belgeyiDonustur(oge: BelgeOgesi) {
        try {
            const ofis = await ofisMotorunuYukle();
            const { pdf, kucultulenGorsel } = await ofis.donustur(oge.dosya, () =>
                belgeyiGuncelle(oge.id, { durum: "donusturuluyor" }),
            );
            const sayfa = await sayfaSayisi(pdf);
            belgeyiGuncelle(oge.id, {
                durum: "hazir",
                pdf: new Blob([pdf as BlobPart], { type: PDF_TURU }),
                sayfa,
                kucultulenGorsel,
            });
        } catch (hata) {
            belgeyiGuncelle(oge.id, { durum: "hata", hata: hataMetni(hata) });
        }
    }

    function dosyalariEkle(dosyalar: Iterable<File>) {
        const yeniBelgeler: BelgeOgesi[] = [];
        const yeniGorseller: GorselOgesi[] = [];
        const red: string[] = [];
        for (const dosya of dosyalar) {
            const tur = dosyaTuru(dosya.name);
            if (!tur) {
                red.push(dosya.name);
            } else if (tur === "gorsel") {
                const url = URL.createObjectURL(dosya);
                onizlemeAdresleri.current.add(url);
                yeniGorseller.push({ id: yeniId(), dosya, url });
            } else {
                yeniBelgeler.push({ id: yeniId(), dosya, tur, durum: "bekliyor" });
            }
        }
        setReddedilenler(red);
        if (yeniGorseller.length > 0) {
            setGorseller((liste) => [...liste, ...yeniGorseller]);
            setGorselHatasi("");
        }
        if (yeniBelgeler.length > 0) {
            setBelgeler((liste) => [...liste, ...yeniBelgeler]);
            for (const oge of yeniBelgeler) void belgeyiDonustur(oge);
        }
    }

    function belgeyiKaldir(id: string) {
        setBelgeler((liste) => liste.filter((b) => b.id !== id));
    }

    function gorseliKaldir(oge: GorselOgesi) {
        URL.revokeObjectURL(oge.url);
        onizlemeAdresleri.current.delete(oge.url);
        setGorseller((liste) => liste.filter((g) => g.id !== oge.id));
    }

    function gorseliTasi(indeks: number, yon: -1 | 1) {
        setGorseller((liste) => {
            const hedef = indeks + yon;
            if (hedef < 0 || hedef >= liste.length) return liste;
            const yeni = [...liste];
            [yeni[indeks], yeni[hedef]] = [yeni[hedef], yeni[indeks]];
            return yeni;
        });
    }

    async function gorselPdfOlustur() {
        if (gorseller.length === 0) return;
        setGorselIsleniyor(true);
        setGorselHatasi("");
        try {
            const gruplar = birlestir ? [gorseller] : gorseller.map((g) => [g]);
            const yeniSonuclar: GorselSonucu[] = [];
            for (const grup of gruplar) {
                const veri = await gorsellerdenPdf(
                    grup.map((g) => g.dosya),
                    secenek,
                );
                yeniSonuclar.push({
                    id: yeniId(),
                    ad: grup.length === 1 ? pdfAdi(grup[0].dosya.name) : "gorseller.pdf",
                    pdf: new Blob([veri as BlobPart], { type: PDF_TURU }),
                    sayfa: grup.length,
                });
            }
            setGorselSonuclari((liste) => [...liste, ...yeniSonuclar]);
        } catch (hata) {
            setGorselHatasi(hataMetni(hata));
        } finally {
            setGorselIsleniyor(false);
        }
    }

    function hepsiniTemizle() {
        for (const url of onizlemeAdresleri.current) URL.revokeObjectURL(url);
        onizlemeAdresleri.current.clear();
        setBelgeler([]);
        setGorseller([]);
        setGorselSonuclari([]);
        setReddedilenler([]);
        setGorselHatasi("");
    }

    const indirilebilirler: { ad: string; pdf: Blob }[] = [
        ...belgeler.flatMap((b) => (b.pdf ? [{ ad: pdfAdi(b.dosya.name), pdf: b.pdf }] : [])),
        ...gorselSonuclari.map((s) => ({ ad: s.ad, pdf: s.pdf })),
    ];

    async function zipIndir() {
        setZipHazirlaniyor(true);
        try {
            const { default: JSZip } = await import("jszip");
            const zip = new JSZip();
            const kullanilan = new Map<string, number>();
            for (const { ad, pdf } of indirilebilirler) {
                const adet = kullanilan.get(ad) ?? 0;
                kullanilan.set(ad, adet + 1);
                zip.file(adet === 0 ? ad : ad.replace(/\.pdf$/, ` (${adet + 1}).pdf`), pdf);
            }
            indir(await zip.generateAsync({ type: "blob" }), "pdf-dosyalari.zip");
        } finally {
            setZipHazirlaniyor(false);
        }
    }

    function birakildi(event: DragEvent<HTMLDivElement>) {
        event.preventDefault();
        setSurukleniyor(false);
        dosyalariEkle(event.dataTransfer.files);
    }

    const bos = belgeler.length === 0 && gorseller.length === 0 && gorselSonuclari.length === 0;
    const motorMesgul = motor.asama === "indiriliyor" || motor.asama === "baslatiliyor";

    return (
        <div className="pdf-tool">
            <div
                className={`pdf-drop ${surukleniyor ? "is-dragging" : ""}`}
                onDragOver={(event) => {
                    event.preventDefault();
                    event.dataTransfer.dropEffect = "copy";
                    setSurukleniyor(true);
                }}
                onDragLeave={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                        setSurukleniyor(false);
                    }
                }}
                onDrop={birakildi}
            >
                <div className="pdf-drop-icon" aria-hidden="true">
                    <Upload size={26} />
                </div>
                <p className="pdf-drop-title">Dosyalarınızı buraya sürükleyin</p>
                <p className="pdf-drop-sub">veya</p>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => girdiRef.current?.click()}
                >
                    Dosya seç
                </button>
                <input
                    ref={girdiRef}
                    type="file"
                    multiple
                    accept={KABUL_EDILENLER}
                    hidden
                    aria-label="PDF'e dönüştürülecek dosyalar"
                    onChange={(event) => {
                        if (event.target.files) dosyalariEkle(event.target.files);
                        event.target.value = "";
                    }}
                />
                <ul className="pdf-formats" aria-label="Desteklenen biçimler">
                    {BICIM_GRUPLARI.map(({ ad, ikon: Ikon, bicimler }) => (
                        <li key={ad}>
                            <Ikon size={16} aria-hidden="true" />
                            <span>
                                <strong>{ad}</strong> {bicimler}
                            </span>
                        </li>
                    ))}
                </ul>
                <p className="pdf-drop-note">
                    <ShieldCheck size={15} aria-hidden="true" />
                    Dosyalarınız cihazınızdan çıkmaz. Ofis belgeleri için dönüştürme motoru ilk
                    kullanımda bir kez indirilir (yaklaşık 55 MB).
                </p>
                {yalitimYok && (
                    <p className="pdf-alert" role="alert">
                        <CircleAlert size={16} aria-hidden="true" />
                        Tarayıcınız bu sayfada ofis belgesi dönüştürmek için gereken güvenlik
                        yalıtımını sağlayamadı. Görseller yine de dönüştürülebilir; belgeler için
                        güncel bir Chrome, Edge, Firefox veya Safari deneyin.
                    </p>
                )}
                {reddedilenler.length > 0 && (
                    <p className="pdf-alert" role="alert">
                        <CircleAlert size={16} aria-hidden="true" />
                        Desteklenmeyen biçim: {reddedilenler.join(", ")}
                    </p>
                )}
            </div>

            {belgeler.length > 0 && (
                <section className="pdf-card" aria-labelledby="pdf-belgeler-baslik">
                    <div className="pdf-card-head">
                        <h2 id="pdf-belgeler-baslik">Belgeler</h2>
                        <MotorRozeti durum={motor} />
                    </div>
                    {motorMesgul && <MotorIlerlemesi durum={motor} />}
                    {motor.asama === "hata" && (
                        <div className="pdf-alert pdf-alert-block" role="alert">
                            <CircleAlert size={16} aria-hidden="true" />
                            <span>{motor.mesaj}</span>
                            <button
                                type="button"
                                className="pdf-link-button"
                                onClick={() => window.location.reload()}
                            >
                                <RotateCcw size={14} aria-hidden="true" />
                                Sayfayı yenile
                            </button>
                        </div>
                    )}
                    <ul className="pdf-list">
                        {belgeler.map((belge) => (
                            <BelgeSatiri
                                key={belge.id}
                                belge={belge}
                                motorHazir={motor.asama === "hazir"}
                                onKaldir={() => belgeyiKaldir(belge.id)}
                            />
                        ))}
                    </ul>
                </section>
            )}

            {(gorseller.length > 0 || gorselSonuclari.length > 0) && (
                <section className="pdf-card" aria-labelledby="pdf-gorseller-baslik">
                    <div className="pdf-card-head">
                        <h2 id="pdf-gorseller-baslik">Görseller</h2>
                        {gorseller.length > 0 && (
                            <span className="pdf-muted">
                                {gorseller.length} görsel · sırayı oklarla değiştirin
                            </span>
                        )}
                    </div>

                    {gorseller.length > 0 && (
                        <>
                            <ol className="pdf-thumbs">
                                {gorseller.map((gorsel, i) => (
                                    <li key={gorsel.id} className="pdf-thumb">
                                        {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                                        <img src={gorsel.url} alt={gorsel.dosya.name} />
                                        <span className="pdf-thumb-index">{i + 1}</span>
                                        <span className="pdf-thumb-name">{gorsel.dosya.name}</span>
                                        <div className="pdf-thumb-actions">
                                            <button
                                                type="button"
                                                onClick={() => gorseliTasi(i, -1)}
                                                disabled={i === 0}
                                                aria-label={`${gorsel.dosya.name} öne taşı`}
                                            >
                                                <ArrowLeft size={15} aria-hidden="true" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => gorseliTasi(i, 1)}
                                                disabled={i === gorseller.length - 1}
                                                aria-label={`${gorsel.dosya.name} arkaya taşı`}
                                            >
                                                <ArrowRight size={15} aria-hidden="true" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => gorseliKaldir(gorsel)}
                                                aria-label={`${gorsel.dosya.name} kaldır`}
                                            >
                                                <X size={15} aria-hidden="true" />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ol>

                            <div className="pdf-options">
                                <label>
                                    <span>Sayfa boyutu</span>
                                    <select
                                        value={secenek.sayfa}
                                        onChange={(event) =>
                                            setSecenek((s) => ({
                                                ...s,
                                                sayfa: event.target.value as SayfaBoyutu,
                                            }))
                                        }
                                    >
                                        {SAYFA_SECENEKLERI.map((s) => (
                                            <option key={s.kod} value={s.kod}>
                                                {s.ad}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label>
                                    <span>Kenar boşluğu</span>
                                    <select
                                        value={secenek.kenar}
                                        onChange={(event) =>
                                            setSecenek((s) => ({
                                                ...s,
                                                kenar: event.target.value as KenarBoslugu,
                                            }))
                                        }
                                    >
                                        {KENAR_SECENEKLERI.map((k) => (
                                            <option key={k.kod} value={k.kod}>
                                                {k.ad}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                {gorseller.length > 1 && (
                                    <label className="pdf-check">
                                        <input
                                            type="checkbox"
                                            checked={birlestir}
                                            onChange={(event) => setBirlestir(event.target.checked)}
                                        />
                                        <span>Tek PDF&apos;te birleştir</span>
                                    </label>
                                )}
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={gorselPdfOlustur}
                                    disabled={gorselIsleniyor}
                                >
                                    {gorselIsleniyor ? (
                                        <LoaderCircle size={17} className="pdf-spin" aria-hidden="true" />
                                    ) : (
                                        <FileType size={17} aria-hidden="true" />
                                    )}
                                    {gorselIsleniyor ? "Oluşturuluyor…" : "PDF oluştur"}
                                </button>
                            </div>
                        </>
                    )}

                    {gorselHatasi && (
                        <p className="pdf-alert" role="alert">
                            <CircleAlert size={16} aria-hidden="true" />
                            {gorselHatasi}
                        </p>
                    )}

                    {gorselSonuclari.length > 0 && (
                        <ul className="pdf-list">
                            {gorselSonuclari.map((sonuc) => (
                                <li key={sonuc.id} className="pdf-row is-done">
                                    <span className="pdf-row-icon" aria-hidden="true">
                                        <Images size={18} />
                                    </span>
                                    <div className="pdf-row-main">
                                        <span className="pdf-row-name">{sonuc.ad}</span>
                                        <span className="pdf-row-status">
                                            <CircleCheck size={14} aria-hidden="true" />
                                            {sayfaMetni(sonuc.sayfa)} · {boyutYaz(sonuc.pdf.size)}
                                        </span>
                                    </div>
                                    <div className="pdf-row-actions">
                                        <button
                                            type="button"
                                            className="pdf-download"
                                            onClick={() => indir(sonuc.pdf, sonuc.ad)}
                                        >
                                            <Download size={16} aria-hidden="true" />
                                            İndir
                                        </button>
                                        <button
                                            type="button"
                                            className="pdf-icon-button"
                                            onClick={() =>
                                                setGorselSonuclari((liste) =>
                                                    liste.filter((s) => s.id !== sonuc.id),
                                                )
                                            }
                                            aria-label={`${sonuc.ad} kaldır`}
                                        >
                                            <X size={16} aria-hidden="true" />
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            )}

            {!bos && (
                <div className="pdf-bottom">
                    <button type="button" className="pdf-link-button" onClick={hepsiniTemizle}>
                        <Trash2 size={15} aria-hidden="true" />
                        Listeyi temizle
                    </button>
                    {indirilebilirler.length > 1 && (
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={zipIndir}
                            disabled={zipHazirlaniyor}
                        >
                            {zipHazirlaniyor ? (
                                <LoaderCircle size={17} className="pdf-spin" aria-hidden="true" />
                            ) : (
                                <FileArchive size={17} aria-hidden="true" />
                            )}
                            Tümünü ZIP olarak indir ({indirilebilirler.length})
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

function MotorRozeti({ durum }: { durum: MotorDurumu }) {
    if (durum.asama === "hazir") {
        return (
            <span className="pdf-engine is-ready">
                <CircleCheck size={14} aria-hidden="true" />
                Motor hazır
            </span>
        );
    }
    if (durum.asama === "hata") {
        return (
            <span className="pdf-engine is-error">
                {durum.coktu ? "Motor durdu" : "Motor yüklenemedi"}
            </span>
        );
    }
    if (durum.asama === "bosta") return null;
    return (
        <span className="pdf-engine">
            <LoaderCircle size={14} className="pdf-spin" aria-hidden="true" />
            Motor yükleniyor
        </span>
    );
}

function MotorIlerlemesi({ durum }: { durum: MotorDurumu }) {
    const oran = durum.asama === "indiriliyor" ? durum.oran : null;
    const yuzde = oran === null ? null : Math.round(oran * 100);
    return (
        <div className="pdf-progress" role="status">
            <div className="pdf-progress-text">
                <span>
                    {durum.asama === "baslatiliyor"
                        ? "Dönüştürme motoru başlatılıyor…"
                        : "Dönüştürme motoru indiriliyor…"}
                </span>
                {yuzde !== null && durum.asama === "indiriliyor" && <span>%{yuzde}</span>}
            </div>
            <div
                className={`pdf-progress-bar ${yuzde === null || durum.asama === "baslatiliyor" ? "is-indeterminate" : ""}`}
            >
                <span style={{ width: `${durum.asama === "baslatiliyor" ? 100 : (yuzde ?? 0)}%` }} />
            </div>
            <p className="pdf-muted">
                Yalnızca ilk kullanımda indirilir; sonraki dönüştürmeler saniyeler sürer.
            </p>
        </div>
    );
}

function BelgeSatiri({
    belge,
    motorHazir,
    onKaldir,
}: {
    belge: BelgeOgesi;
    motorHazir: boolean;
    onKaldir: () => void;
}) {
    const Ikon = BELGE_IKONLARI[belge.tur];
    const ad = pdfAdi(belge.dosya.name);

    let durum;
    if (belge.durum === "hazir" && belge.pdf) {
        durum = (
            <>
                <CircleCheck size={14} aria-hidden="true" />
                {[
                    sayfaMetni(belge.sayfa),
                    boyutYaz(belge.pdf.size),
                    belge.kucultulenGorsel ? `${belge.kucultulenGorsel} büyük görsel küçültüldü` : "",
                ]
                    .filter(Boolean)
                    .join(" · ")}
            </>
        );
    } else if (belge.durum === "hata") {
        durum = (
            <>
                <CircleAlert size={14} aria-hidden="true" />
                {belge.hata}
            </>
        );
    } else if (belge.durum === "donusturuluyor") {
        durum = (
            <>
                <LoaderCircle size={14} className="pdf-spin" aria-hidden="true" />
                Dönüştürülüyor…
            </>
        );
    } else {
        durum = motorHazir ? "Sırada" : "Motor bekleniyor";
    }

    return (
        <li className={`pdf-row is-${belge.durum}`}>
            <span className={`pdf-row-icon is-${belge.tur}`} aria-hidden="true">
                <Ikon size={18} />
            </span>
            <div className="pdf-row-main">
                <span className="pdf-row-name" title={belge.dosya.name}>
                    {belge.dosya.name}
                    <small>{boyutYaz(belge.dosya.size)}</small>
                </span>
                <span className="pdf-row-status" aria-live="polite">
                    {durum}
                </span>
            </div>
            <div className="pdf-row-actions">
                {belge.durum === "hazir" && belge.pdf && (
                    <button
                        type="button"
                        className="pdf-download"
                        onClick={() => indir(belge.pdf as Blob, ad)}
                    >
                        <Download size={16} aria-hidden="true" />
                        İndir
                    </button>
                )}
                <button
                    type="button"
                    className="pdf-icon-button"
                    onClick={onKaldir}
                    aria-label={`${belge.dosya.name} kaldır`}
                >
                    <X size={16} aria-hidden="true" />
                </button>
            </div>
        </li>
    );
}
