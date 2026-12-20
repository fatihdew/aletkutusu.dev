"use client";

import { useDeferredValue, useEffect, useRef, useState, type KeyboardEvent } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import {
    Bold,
    Check,
    Code,
    Columns2,
    Copy,
    Download,
    Eye,
    FileText,
    Heading,
    Image as ImageIcon,
    Italic,
    Link,
    List,
    ListOrdered,
    ListTodo,
    Minus,
    PenLine,
    Quote,
    RotateCcw,
    SquareCode,
    Strikethrough,
    Table,
    Trash2,
    type LucideIcon,
} from "lucide-react";
import {
    ORNEK_METIN,
    belgeBasligi,
    bicimUygula,
    dosyaAdi,
    htmlBelgesi,
    istatistikHesapla,
    type BicimEylemi,
    type Duzenleme,
} from "../lib/markdown";

const DEPO_ANAHTARI = "aletkutusu:markdown-taslak";

type Gorunum = "duzenle" | "bolunmus" | "onizleme";

const GORUNUMLER: { kod: Gorunum; ad: string; ikon: LucideIcon }[] = [
    { kod: "duzenle", ad: "Düzenle", ikon: PenLine },
    { kod: "bolunmus", ad: "Bölünmüş", ikon: Columns2 },
    { kod: "onizleme", ad: "Önizleme", ikon: Eye },
];

const ARAC_GRUPLARI: { eylem: BicimEylemi; ad: string; ikon: LucideIcon; kisayol?: string }[][] = [
    [
        { eylem: "baslik", ad: "Başlık", ikon: Heading },
        { eylem: "kalin", ad: "Kalın", ikon: Bold, kisayol: "Ctrl+B" },
        { eylem: "italik", ad: "İtalik", ikon: Italic, kisayol: "Ctrl+I" },
        { eylem: "ustuCizili", ad: "Üstü çizili", ikon: Strikethrough },
    ],
    [
        { eylem: "liste", ad: "Madde listesi", ikon: List },
        { eylem: "sirali", ad: "Numaralı liste", ikon: ListOrdered },
        { eylem: "gorev", ad: "Görev listesi", ikon: ListTodo },
        { eylem: "alinti", ad: "Alıntı", ikon: Quote },
    ],
    [
        { eylem: "baglanti", ad: "Bağlantı", ikon: Link, kisayol: "Ctrl+K" },
        { eylem: "gorsel", ad: "Görsel", ikon: ImageIcon },
        { eylem: "kod", ad: "Satır içi kod", ikon: Code },
        { eylem: "kodBlogu", ad: "Kod bloğu", ikon: SquareCode },
        { eylem: "tablo", ad: "Tablo", ikon: Table },
        { eylem: "cizgi", ad: "Yatay çizgi", ikon: Minus },
    ],
];

const KISAYOLLAR: Record<string, BicimEylemi> = { b: "kalin", i: "italik", k: "baglanti" };

/** react-markdown passes its syntax-tree node to components; it must not reach the DOM. */
function domOzellikleri<T extends { node?: unknown }>(props: T): Omit<T, "node"> {
    const kopya = { ...props };
    delete kopya.node;
    return kopya;
}

const BILESENLER: Components = {
    a: (props) => <a {...domOzellikleri(props)} target="_blank" rel="noopener noreferrer" />,
    table: (props) => (
        <div className="md-table-wrap">
            <table {...domOzellikleri(props)} />
        </div>
    ),
};

function dosyaIndir(icerik: string, ad: string, tur: string) {
    const url = URL.createObjectURL(new Blob([icerik], { type: `${tur};charset=utf-8` }));
    const baglanti = document.createElement("a");
    baglanti.href = url;
    baglanti.download = ad;
    baglanti.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function MarkdownOnizleme() {
    const [metin, setMetin] = useState(ORNEK_METIN);
    const [gorunum, setGorunum] = useState<Gorunum>("bolunmus");
    const [kopyalanan, setKopyalanan] = useState<"md" | "html" | null>(null);
    const editorRef = useRef<HTMLTextAreaElement>(null);
    const onizlemeRef = useRef<HTMLDivElement>(null);
    const onizlenecek = useDeferredValue(metin);
    const istatistik = istatistikHesapla(metin);

    // The saved draft can only be read in the browser, after hydration.
    useEffect(() => {
        let kayitli: string | null = null;
        try {
            kayitli = localStorage.getItem(DEPO_ANAHTARI);
        } catch {
            kayitli = null;
        }
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (kayitli !== null) setMetin(kayitli);
    }, []);

    function metniGuncelle(yeni: string) {
        setMetin(yeni);
        setKopyalanan(null);
        try {
            localStorage.setItem(DEPO_ANAHTARI, yeni);
        } catch {
            // Storage can be full or blocked; the editor keeps working without it.
        }
    }

    /** Applies one replacement through the browser so Ctrl+Z can undo it. */
    function duzenle(d: Duzenleme) {
        const ta = editorRef.current;
        if (!ta) return;
        const beklenen = ta.value.slice(0, d.bas) + d.yeni + ta.value.slice(d.son);
        ta.focus();
        ta.setSelectionRange(d.bas, d.son);
        let uygulandi = false;
        if (document.activeElement === ta && (d.yeni !== "" || d.bas !== d.son)) {
            try {
                uygulandi = document.execCommand("insertText", false, d.yeni);
            } catch {
                uygulandi = false;
            }
        }
        if (!uygulandi || ta.value !== beklenen) {
            ta.value = beklenen;
            metniGuncelle(beklenen);
        }
        ta.setSelectionRange(d.secimBas, d.secimSon);
    }

    function bicimle(eylem: BicimEylemi) {
        const ta = editorRef.current;
        if (!ta) return;
        duzenle(bicimUygula(ta.value, ta.selectionStart, ta.selectionEnd, eylem));
    }

    function tumunuDegistir(yeni: string) {
        const ta = editorRef.current;
        if (!ta) return;
        duzenle({ bas: 0, son: ta.value.length, yeni, secimBas: 0, secimSon: 0 });
    }

    function kisayol(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
        const eylem = KISAYOLLAR[event.key.toLocaleLowerCase("en")];
        if (!eylem) return;
        event.preventDefault();
        bicimle(eylem);
    }

    async function kopyala(tur: "md" | "html") {
        const icerik = tur === "md" ? metin : (onizlemeRef.current?.innerHTML ?? "");
        try {
            await navigator.clipboard.writeText(icerik);
            setKopyalanan(tur);
            window.setTimeout(() => setKopyalanan((simdiki) => (simdiki === tur ? null : simdiki)), 1800);
        } catch {
            setKopyalanan(null);
        }
    }

    function indir(tur: "md" | "html") {
        const baslik = belgeBasligi(metin);
        const ad = dosyaAdi(baslik);
        if (tur === "md") {
            dosyaIndir(metin, `${ad}.md`, "text/markdown");
        } else {
            const govde = onizlemeRef.current?.innerHTML ?? "";
            dosyaIndir(htmlBelgesi(baslik, govde), `${ad}.html`, "text/html");
        }
    }

    const bos = metin.trim() === "";
    const duzenlemeKapali = gorunum === "onizleme";

    return (
        <div className="md-tool">
            <section className="md-card" aria-label="Markdown editörü">
                <div className="md-toolbar">
                    <div className="md-format" role="toolbar" aria-label="Biçimlendirme">
                        {ARAC_GRUPLARI.map((grup, i) => (
                            <div key={i} className="md-format-group">
                                {grup.map(({ eylem, ad, ikon: Ikon, kisayol: tus }) => (
                                    <button
                                        key={eylem}
                                        type="button"
                                        onClick={() => bicimle(eylem)}
                                        disabled={duzenlemeKapali}
                                        aria-label={tus ? `${ad} (${tus})` : ad}
                                        title={tus ? `${ad} (${tus})` : ad}
                                    >
                                        <Ikon size={17} aria-hidden="true" />
                                    </button>
                                ))}
                            </div>
                        ))}
                    </div>
                    <div className="md-views" role="group" aria-label="Görünüm">
                        {GORUNUMLER.map(({ kod, ad, ikon: Ikon }) => (
                            <button
                                key={kod}
                                type="button"
                                className={gorunum === kod ? "is-active" : ""}
                                aria-pressed={gorunum === kod}
                                onClick={() => setGorunum(kod)}
                            >
                                <Ikon size={16} aria-hidden="true" />
                                <span>{ad}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className={`md-panes is-${gorunum}`}>
                    <div className="md-pane md-pane-editor">
                        <label htmlFor="md-editor" className="md-pane-head">
                            Markdown
                        </label>
                        <textarea
                            id="md-editor"
                            ref={editorRef}
                            value={metin}
                            onChange={(event) => metniGuncelle(event.target.value)}
                            onKeyDown={kisayol}
                            spellCheck={false}
                            autoCapitalize="off"
                            autoComplete="off"
                            placeholder={"# Başlık\n\nMarkdown metninizi buraya yazın veya yapıştırın…"}
                        />
                    </div>
                    <div className="md-pane md-pane-preview">
                        <span className="md-pane-head">Önizleme</span>
                        <div className="md-preview-scroll">
                            {bos ? (
                                <p className="md-preview-empty">
                                    Önizleme, siz yazdıkça burada görünecek.
                                </p>
                            ) : (
                                <div className="md-preview" ref={onizlemeRef}>
                                    <Markdown remarkPlugins={[remarkGfm]} components={BILESENLER}>
                                        {onizlenecek}
                                    </Markdown>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="md-footer">
                    <p className="md-stats" aria-live="polite">
                        <span>{istatistik.kelime.toLocaleString("tr-TR")} kelime</span>
                        <span>{istatistik.karakter.toLocaleString("tr-TR")} karakter</span>
                        <span>{istatistik.satir.toLocaleString("tr-TR")} satır</span>
                        {istatistik.okumaDakika > 0 && (
                            <span>~{istatistik.okumaDakika} dk okuma</span>
                        )}
                    </p>
                    <div className="md-actions">
                        <button type="button" onClick={() => kopyala("md")} disabled={bos}>
                            {kopyalanan === "md" ? (
                                <Check size={16} aria-hidden="true" />
                            ) : (
                                <Copy size={16} aria-hidden="true" />
                            )}
                            {kopyalanan === "md" ? "Kopyalandı" : "Markdown'ı kopyala"}
                        </button>
                        <button type="button" onClick={() => kopyala("html")} disabled={bos}>
                            {kopyalanan === "html" ? (
                                <Check size={16} aria-hidden="true" />
                            ) : (
                                <FileText size={16} aria-hidden="true" />
                            )}
                            {kopyalanan === "html" ? "Kopyalandı" : "HTML'yi kopyala"}
                        </button>
                        <button type="button" onClick={() => indir("md")} disabled={bos}>
                            <Download size={16} aria-hidden="true" />
                            .md indir
                        </button>
                        <button type="button" onClick={() => indir("html")} disabled={bos}>
                            <Download size={16} aria-hidden="true" />
                            .html indir
                        </button>
                    </div>
                </div>
            </section>

            <div className="md-secondary">
                <p className="md-privacy">
                    Metniniz yalnızca bu tarayıcıda otomatik olarak saklanır; hiçbir sunucuya
                    gönderilmez.
                </p>
                <div className="md-secondary-actions">
                    <button type="button" onClick={() => tumunuDegistir(ORNEK_METIN)}>
                        <RotateCcw size={15} aria-hidden="true" />
                        Örneği yükle
                    </button>
                    <button type="button" onClick={() => tumunuDegistir("")} disabled={metin === ""}>
                        <Trash2 size={15} aria-hidden="true" />
                        Temizle
                    </button>
                </div>
            </div>

            <section className="md-card md-cheatsheet" aria-labelledby="md-rehber-baslik">
                <h2 id="md-rehber-baslik">Markdown kısa rehberi</h2>
                <div className="md-table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th scope="col">Yazdığınız</th>
                                <th scope="col">Sonuç</th>
                            </tr>
                        </thead>
                        <tbody>
                            {KISA_REHBER.map(([sozdizimi, sonuc]) => (
                                <tr key={sozdizimi}>
                                    <td>
                                        <code>{sozdizimi}</code>
                                    </td>
                                    <td>{sonuc}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

const KISA_REHBER: [string, string][] = [
    ["# Başlık", "Birinci düzey başlık (## ile ###### arası alt başlıklar)"],
    ["**kalın**", "Kalın yazı"],
    ["*italik*", "İtalik yazı"],
    ["~~üstü çizili~~", "Üstü çizili yazı"],
    ["[metin](https://…)", "Bağlantı"],
    ["![açıklama](https://…)", "Görsel"],
    ["- öğe", "Madde işaretli liste"],
    ["1. öğe", "Numaralı liste"],
    ["- [ ] görev", "Görev listesi ([x] ile işaretli)"],
    ["> alıntı", "Alıntı bloğu"],
    ["`kod`", "Satır içi kod"],
    ["```", "Kod bloğu (açılış ve kapanış satırı)"],
    ["| a | b |", "Tablo (ikinci satır | --- | --- |)"],
    ["---", "Yatay çizgi"],
];
