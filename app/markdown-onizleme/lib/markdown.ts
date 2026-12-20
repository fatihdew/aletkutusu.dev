export const ORNEK_METIN = `# Markdown Önizleme

Markdown, **kalın**, *italik* ve ~~üstü çizili~~ gibi biçimleri düz metinle yazmanızı sağlar.
Soldaki metni değiştirin; önizleme siz yazdıkça güncellenir.

## Listeler

- Sırasız liste öğesi
- İç içe listeler için iki boşluk girintileyin
  - Alt öğe

1. Sıralı liste
2. İkinci adım

## Görev listesi

- [x] Markdown sözdizimini öğren
- [ ] README dosyasını yaz

## Bağlantı ve alıntı

[aletkutusu.dev](https://aletkutusu.dev) üzerindeki diğer araçlara da göz atın.

> Alıntılar, satır başına \`>\` işareti koyularak yazılır.

## Kod

Satır içi kod için \`ters tırnak\` kullanın. Kod blokları üç ters tırnakla açılır:

\`\`\`js
function selamla(ad) {
  return \`Merhaba, \${ad}!\`;
}
\`\`\`

## Tablo

| Sözdizimi | Sonuç |
| --- | --- |
| \`**metin**\` | **kalın** |
| \`*metin*\` | *italik* |
| \`~~metin~~\` | ~~üstü çizili~~ |

---

Bu metin tarayıcınızda saklanır; sayfayı yenilediğinizde kaldığınız yerden devam edersiniz.
`;

export interface MetinIstatistigi {
    kelime: number;
    karakter: number;
    satir: number;
    okumaDakika: number;
}

const KELIME = /[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu;

export function istatistikHesapla(metin: string): MetinIstatistigi {
    const kelime = metin.match(KELIME)?.length ?? 0;
    return {
        kelime,
        karakter: [...metin].length,
        satir: metin === "" ? 0 : metin.split("\n").length,
        // About 200 words a minute for Turkish prose.
        okumaDakika: kelime === 0 ? 0 : Math.max(1, Math.round(kelime / 200)),
    };
}

/**
 * One text replacement: replace old[bas, son) with `yeni`, then select
 * [secimBas, secimSon) in the new text. Kept as a single range so the editor
 * can apply it with the browser's own undo history.
 */
export interface Duzenleme {
    bas: number;
    son: number;
    yeni: string;
    secimBas: number;
    secimSon: number;
}

export type BicimEylemi =
    | "kalin"
    | "italik"
    | "ustuCizili"
    | "kod"
    | "baslik"
    | "liste"
    | "sirali"
    | "gorev"
    | "alinti"
    | "baglanti"
    | "gorsel"
    | "kodBlogu"
    | "tablo"
    | "cizgi";

const SARMALAR: Partial<Record<BicimEylemi, [isaret: string, yerTutucu: string]>> = {
    kalin: ["**", "kalın metin"],
    italik: ["*", "italik metin"],
    ustuCizili: ["~~", "üstü çizili metin"],
    kod: ["`", "kod"],
};

const SATIR_ONEKLERI: Partial<Record<BicimEylemi, string>> = {
    baslik: "## ",
    liste: "- ",
    gorev: "- [ ] ",
    alinti: "> ",
};

/** Wraps the selection in a marker, or unwraps it when it is already wrapped. */
function sarmala(
    metin: string,
    bas: number,
    son: number,
    isaret: string,
    yerTutucu: string,
): Duzenleme {
    const n = isaret.length;
    const secili = metin.slice(bas, son);
    const cift = isaret.repeat(2);
    const uclu = isaret.repeat(3);
    // With a one-character marker, "**bold**" must not be mistaken for "*italic*"
    // ("***both***" still counts).
    const kalinMi = (s: string) =>
        n === 1 && s.startsWith(cift) && s.endsWith(cift) && !(s.startsWith(uclu) && s.endsWith(uclu));

    // **metin** selected together with its markers.
    if (
        secili.length >= 2 * n + 1 &&
        secili.startsWith(isaret) &&
        secili.endsWith(isaret) &&
        !kalinMi(secili)
    ) {
        const ic = secili.slice(n, secili.length - n);
        return { bas, son, yeni: ic, secimBas: bas, secimSon: bas + ic.length };
    }
    // Only the inner text selected, markers just outside.
    const distaKalin =
        n === 1 &&
        metin[bas - 2] === isaret &&
        metin[son + 1] === isaret &&
        !(metin[bas - 3] === isaret && metin[son + 2] === isaret);
    if (
        bas >= n &&
        metin.slice(bas - n, bas) === isaret &&
        metin.slice(son, son + n) === isaret &&
        !distaKalin
    ) {
        return { bas: bas - n, son: son + n, yeni: secili, secimBas: bas - n, secimSon: son - n };
    }

    const ic = secili || yerTutucu;
    return {
        bas,
        son,
        yeni: isaret + ic + isaret,
        secimBas: bas + n,
        secimSon: bas + n + ic.length,
    };
}

/** Adds a prefix to every selected line, or removes it when all lines already have it. */
function satirlaraOnekle(
    metin: string,
    bas: number,
    son: number,
    onek: (sira: number) => string,
    onekKalibi: RegExp,
    /** What to strip before adding the prefix, e.g. another kind of list marker. */
    eskiOnek: RegExp = onekKalibi,
): Duzenleme {
    const satirBas = bas === 0 ? 0 : metin.lastIndexOf("\n", bas - 1) + 1;
    let satirSon = metin.indexOf("\n", son > bas && metin[son - 1] === "\n" ? son - 1 : son);
    if (satirSon === -1) satirSon = metin.length;

    const satirlar = metin.slice(satirBas, satirSon).split("\n");
    const doluSatirlar = satirlar.filter((s) => s.trim() !== "");
    const hepsindeVar = doluSatirlar.length > 0 && doluSatirlar.every((s) => onekKalibi.test(s));

    let sira = 0;
    const yeniSatirlar = satirlar.map((s) => {
        if (hepsindeVar) return s.replace(onekKalibi, "");
        if (s.trim() === "" && satirlar.length > 1) return s;
        sira += 1;
        return onek(sira) + s.replace(eskiOnek, "");
    });
    const yeni = yeniSatirlar.join("\n");

    // A single empty line keeps the cursor after the new prefix.
    if (satirlar.length === 1 && satirlar[0] === "" && !hepsindeVar) {
        return { bas: satirBas, son: satirSon, yeni, secimBas: satirBas + yeni.length, secimSon: satirBas + yeni.length };
    }
    return { bas: satirBas, son: satirSon, yeni, secimBas: satirBas, secimSon: satirBas + yeni.length };
}

/** Inserts a block on its own lines, separated from the text around it by blank lines. */
function blokEkle(
    metin: string,
    bas: number,
    son: number,
    blok: string,
    secimIcinde: [number, number],
): Duzenleme {
    const once = metin.slice(0, bas);
    const sonra = metin.slice(son);
    const bastaki = once === "" || once.endsWith("\n\n") ? "" : once.endsWith("\n") ? "\n" : "\n\n";
    const sondaki = sonra.startsWith("\n\n") ? "" : sonra.startsWith("\n") ? "\n" : sonra === "" ? "\n" : "\n\n";
    const yeni = bastaki + blok + sondaki;
    const baslangic = bas + bastaki.length;
    return {
        bas,
        son,
        yeni,
        secimBas: baslangic + secimIcinde[0],
        secimSon: baslangic + secimIcinde[1],
    };
}

export function bicimUygula(
    metin: string,
    bas: number,
    son: number,
    eylem: BicimEylemi,
): Duzenleme {
    const sarma = SARMALAR[eylem];
    if (sarma) return sarmala(metin, bas, son, sarma[0], sarma[1]);

    // Switching between list kinds replaces the old marker instead of stacking on it.
    const listeIsareti = /^(?:[-*+] \[[ xX]\] |[-*+] |\d+[.)] )/;
    const onek = SATIR_ONEKLERI[eylem];
    if (onek) {
        if (eylem === "baslik") return satirlaraOnekle(metin, bas, son, () => onek, /^#{1,6} /);
        if (eylem === "alinti") return satirlaraOnekle(metin, bas, son, () => onek, /^> ?/);
        const kalip = eylem === "gorev" ? /^[-*+] \[[ xX]\] / : /^[-*+] (?!\[[ xX]\] )/;
        return satirlaraOnekle(metin, bas, son, () => onek, kalip, listeIsareti);
    }
    if (eylem === "sirali") {
        return satirlaraOnekle(metin, bas, son, (sira) => `${sira}. `, /^\d+[.)] /, listeIsareti);
    }

    const secili = metin.slice(bas, son);
    if (eylem === "baglanti" || eylem === "gorsel") {
        const gorsel = eylem === "gorsel";
        const yazi = secili || (gorsel ? "açıklama" : "bağlantı metni");
        const yeni = `${gorsel ? "!" : ""}[${yazi}](https://)`;
        // Select the text placeholder when nothing was selected, otherwise the URL.
        const urlBas = bas + yeni.length - "https://)".length;
        return secili
            ? { bas, son, yeni, secimBas: urlBas, secimSon: urlBas + "https://".length }
            : {
                  bas,
                  son,
                  yeni,
                  secimBas: bas + (gorsel ? 2 : 1),
                  secimSon: bas + (gorsel ? 2 : 1) + yazi.length,
              };
    }
    if (eylem === "kodBlogu") {
        const ic = secili || "kod";
        return blokEkle(metin, bas, son, "```\n" + ic + "\n```", [4, 4 + ic.length]);
    }
    if (eylem === "tablo") {
        const tablo = "| Başlık | Başlık |\n| --- | --- |\n| Hücre | Hücre |";
        return blokEkle(metin, bas, son, tablo, [2, 8]);
    }
    // cizgi
    return blokEkle(metin, bas, son, "---", [3, 3]);
}

/** Wraps rendered preview HTML in a minimal standalone document for download. */
export function htmlBelgesi(baslik: string, govde: string): string {
    const guvenliBaslik = baslik.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${guvenliBaslik}</title>
<style>
body{max-width:760px;margin:40px auto;padding:0 20px;font:16px/1.7 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1e293b}
h1,h2,h3{line-height:1.25}h1,h2{padding-bottom:.3em;border-bottom:1px solid #e2e8f0}
a{color:#2563eb}code{padding:.15em .4em;border-radius:4px;background:#f1f5f9;font-size:.9em}
pre{padding:16px;overflow:auto;border-radius:8px;background:#0f172a;color:#e2e8f0}pre code{padding:0;background:none}
blockquote{margin:0;padding:0 1em;border-left:4px solid #cbd5e1;color:#475569}
table{border-collapse:collapse}th,td{padding:6px 12px;border:1px solid #cbd5e1}th{background:#f8fafc}
img{max-width:100%}hr{border:0;border-top:1px solid #e2e8f0}
li:has(>input[type=checkbox]){list-style:none}
</style>
</head>
<body>
${govde}
</body>
</html>
`;
}

const ASCII: Record<string, string> = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" };

/** "Markdown Önizleme" → "markdown-onizleme", for download file names. */
export function dosyaAdi(baslik: string): string {
    const ad = baslik
        .toLocaleLowerCase("tr")
        .replace(/[çğıöşü]/g, (c) => ASCII[c])
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60)
        .replace(/-+$/, "");
    return ad || "markdown";
}

/** First heading of the document, for the downloaded file's title. */
export function belgeBasligi(metin: string): string {
    const eslesme = metin.match(/^#{1,6}\s+(.+?)\s*#*\s*$/m);
    return eslesme?.[1].replace(/[*_`~]/g, "").trim() || "Markdown belgesi";
}
