"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import {
    Check,
    Copy,
    Download,
    Link as LinkIcon,
    QrCode,
    Type,
    Upload,
    UserRound,
    Wifi,
    X,
} from "lucide-react";

type QrType = "link" | "text" | "contact" | "wifi";
type DownloadFormat = "png" | "svg";

const types = [
    { id: "link" as const, label: "Bağlantı", icon: LinkIcon },
    { id: "text" as const, label: "Metin", icon: Type },
    { id: "contact" as const, label: "Kişi", icon: UserRound },
    { id: "wifi" as const, label: "Wi-Fi", icon: Wifi },
];

const escapeValue = (value: string) =>
    value.replaceAll("\\", "\\\\").replaceAll(";", "\\;").replaceAll(",", "\\,");

export default function QrCodeGenerator() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [type, setType] = useState<QrType>("link");
    const [link, setLink] = useState("https://aletkutusu.dev");
    const [text, setText] = useState("");
    const [contact, setContact] = useState({
        name: "",
        phone: "",
        email: "",
        company: "",
    });
    const [wifi, setWifi] = useState({
        ssid: "",
        password: "",
        security: "WPA",
        hidden: false,
    });
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState("");
    const [darkColor, setDarkColor] = useState("#0f172a");
    const [lightColor, setLightColor] = useState("#ffffff");
    const [logo, setLogo] = useState<string | null>(null);
    const [downloadFormat, setDownloadFormat] = useState<DownloadFormat>("png");

    const value = useMemo(() => {
        if (type === "link") return link.trim();
        if (type === "text") return text.trim();
        if (type === "contact") {
            return [
                "BEGIN:VCARD",
                "VERSION:3.0",
                `FN:${escapeValue(contact.name)}`,
                contact.company && `ORG:${escapeValue(contact.company)}`,
                contact.phone && `TEL:${escapeValue(contact.phone)}`,
                contact.email && `EMAIL:${escapeValue(contact.email)}`,
                "END:VCARD",
            ]
                .filter(Boolean)
                .join("\n");
        }
        return `WIFI:T:${wifi.security};S:${escapeValue(wifi.ssid)};P:${escapeValue(
            wifi.password
        )};H:${wifi.hidden ? "true" : "false"};;`;
    }, [contact, link, text, type, wifi]);

    const canGenerate =
        (type === "link" && Boolean(link.trim())) ||
        (type === "text" && Boolean(text.trim())) ||
        (type === "contact" && Boolean(contact.name.trim())) ||
        (type === "wifi" && Boolean(wifi.ssid.trim()));

    useEffect(() => {
        if (!canvasRef.current || !canGenerate) return;

        setError("");
        QRCode.toCanvas(canvasRef.current, value, {
            width: 300,
            margin: 2,
            errorCorrectionLevel: logo ? "H" : "M",
            color: { dark: darkColor, light: lightColor },
        })
            .then(() => {
                if (!logo || !canvasRef.current) return;
                const image = new Image();
                image.onload = () => {
                    const canvas = canvasRef.current;
                    if (!canvas) return;
                    const context = canvas.getContext("2d");
                    if (!context) return;

                    const logoSize = 58;
                    const padding = 7;
                    const boxSize = logoSize + padding * 2;
                    const x = (canvas.width - boxSize) / 2;
                    const y = (canvas.height - boxSize) / 2;

                    context.fillStyle = lightColor;
                    context.beginPath();
                    context.roundRect(x, y, boxSize, boxSize, 10);
                    context.fill();
                    context.save();
                    context.beginPath();
                    context.roundRect(x + padding, y + padding, logoSize, logoSize, 7);
                    context.clip();
                    context.drawImage(image, x + padding, y + padding, logoSize, logoSize);
                    context.restore();
                };
                image.src = logo;
            })
            .catch(() => setError("QR kod oluşturulamadı. Lütfen bilgileri kontrol edin."));
    }, [canGenerate, darkColor, lightColor, logo, value]);

    function uploadLogo(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            setError("Logo dosyası 2 MB'dan küçük olmalıdır.");
            event.target.value = "";
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            setLogo(String(reader.result));
            setError("");
        };
        reader.readAsDataURL(file);
    }

    async function downloadQr() {
        const canvas = canvasRef.current;
        if (!canvas || !canGenerate) return;

        if (downloadFormat === "svg") {
            try {
                let svg = await QRCode.toString(value, {
                    type: "svg",
                    margin: 2,
                    errorCorrectionLevel: logo ? "H" : "M",
                    color: { dark: darkColor, light: lightColor },
                });

                if (logo) {
                    const viewBox = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
                    const size = Number(viewBox?.[1] ?? 41);
                    const logoSize = size * 0.2;
                    const padding = size * 0.025;
                    const boxSize = logoSize + padding * 2;
                    const position = (size - boxSize) / 2;
                    const logoPosition = position + padding;
                    const safeLogo = logo.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
                    const overlay = `<rect x="${position}" y="${position}" width="${boxSize}" height="${boxSize}" rx="${padding}" fill="${lightColor}"/><image href="${safeLogo}" x="${logoPosition}" y="${logoPosition}" width="${logoSize}" height="${logoSize}" preserveAspectRatio="xMidYMid meet"/>`;
                    svg = svg.replace("</svg>", `${overlay}</svg>`);
                }

                const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
                const url = URL.createObjectURL(blob);
                const linkElement = document.createElement("a");
                linkElement.download = `aletkutusu-${type}-qr.svg`;
                linkElement.href = url;
                linkElement.click();
                URL.revokeObjectURL(url);
            } catch {
                setError("SVG dosyası oluşturulamadı. Lütfen tekrar deneyin.");
            }
            return;
        }

        const linkElement = document.createElement("a");
        linkElement.download = `aletkutusu-${type}-qr.png`;
        linkElement.href = canvas.toDataURL("image/png");
        linkElement.click();
    }

    async function copyQr() {
        const canvas = canvasRef.current;
        if (!canvas || !canGenerate || !navigator.clipboard?.write) return;
        canvas.toBlob(async (blob) => {
            if (!blob) return;
            await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        });
    }

    return (
        <div className="qr-workspace">
            <section className="qr-editor" aria-label="QR kod bilgileri">
                <div className="qr-tabs" role="tablist" aria-label="İçerik türü">
                    {types.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            type="button"
                            role="tab"
                            aria-selected={type === id}
                            className={`qr-tab ${type === id ? "is-active" : ""}`}
                            onClick={() => setType(id)}
                        >
                            <Icon size={18} aria-hidden="true" />
                            {label}
                        </button>
                    ))}
                </div>

                <div className="qr-fields">
                    {type === "link" && (
                        <Field label="Web sitesi bağlantısı" hint="https:// ile başlayan tam adres">
                            <input
                                type="url"
                                value={link}
                                onChange={(event) => setLink(event.target.value)}
                                placeholder="https://ornek.com"
                            />
                        </Field>
                    )}

                    {type === "text" && (
                        <Field label="Metin">
                            <textarea
                                rows={7}
                                value={text}
                                onChange={(event) => setText(event.target.value)}
                                placeholder="QR kodda yer alacak metni yazın..."
                            />
                        </Field>
                    )}

                    {type === "contact" && (
                        <div className="qr-field-grid">
                            <Field label="Ad soyad">
                                <input
                                    value={contact.name}
                                    onChange={(event) =>
                                        setContact({ ...contact, name: event.target.value })
                                    }
                                    placeholder="Ada Yılmaz"
                                />
                            </Field>
                            <Field label="Telefon">
                                <input
                                    type="tel"
                                    value={contact.phone}
                                    onChange={(event) =>
                                        setContact({ ...contact, phone: event.target.value })
                                    }
                                    placeholder="+90 555 000 00 00"
                                />
                            </Field>
                            <Field label="E-posta">
                                <input
                                    type="email"
                                    value={contact.email}
                                    onChange={(event) =>
                                        setContact({ ...contact, email: event.target.value })
                                    }
                                    placeholder="ada@ornek.com"
                                />
                            </Field>
                            <Field label="Şirket">
                                <input
                                    value={contact.company}
                                    onChange={(event) =>
                                        setContact({ ...contact, company: event.target.value })
                                    }
                                    placeholder="Şirket adı"
                                />
                            </Field>
                        </div>
                    )}

                    {type === "wifi" && (
                        <div className="qr-field-grid">
                            <Field label="Ağ adı (SSID)">
                                <input
                                    value={wifi.ssid}
                                    onChange={(event) =>
                                        setWifi({ ...wifi, ssid: event.target.value })
                                    }
                                    placeholder="Ev Wi-Fi"
                                />
                            </Field>
                            <Field label="Şifre">
                                <input
                                    type="text"
                                    value={wifi.password}
                                    onChange={(event) =>
                                        setWifi({ ...wifi, password: event.target.value })
                                    }
                                    placeholder="Wi-Fi şifresi"
                                />
                            </Field>
                            <Field label="Güvenlik">
                                <select
                                    value={wifi.security}
                                    onChange={(event) =>
                                        setWifi({ ...wifi, security: event.target.value })
                                    }
                                >
                                    <option value="WPA">WPA / WPA2</option>
                                    <option value="WEP">WEP</option>
                                    <option value="nopass">Şifresiz</option>
                                </select>
                            </Field>
                            <label className="qr-checkbox">
                                <input
                                    type="checkbox"
                                    checked={wifi.hidden}
                                    onChange={(event) =>
                                        setWifi({ ...wifi, hidden: event.target.checked })
                                    }
                                />
                                Gizli ağ
                            </label>
                        </div>
                    )}
                </div>

                <div className="qr-customize">
                    <div className="qr-customize-heading">
                        <h3>Görünümü özelleştir</h3>
                        <p>QR kodunu markanıza uygun hale getirin.</p>
                    </div>
                    <div className="qr-customize-grid">
                        <label className="qr-color-control">
                            <span>QR rengi</span>
                            <span className="qr-color-input">
                                <input
                                    type="color"
                                    value={darkColor}
                                    onChange={(event) => setDarkColor(event.target.value)}
                                    aria-label="QR kod rengi"
                                />
                                <code>{darkColor.toUpperCase()}</code>
                            </span>
                        </label>
                        <label className="qr-color-control">
                            <span>Arka plan</span>
                            <span className="qr-color-input">
                                <input
                                    type="color"
                                    value={lightColor}
                                    onChange={(event) => setLightColor(event.target.value)}
                                    aria-label="QR kod arka plan rengi"
                                />
                                <code>{lightColor.toUpperCase()}</code>
                            </span>
                        </label>
                        <div className="qr-logo-control">
                            <span>Merkez logosu</span>
                            {logo ? (
                                <div className="qr-logo-selected">
                                    <span
                                        className="qr-logo-thumb"
                                        style={{ backgroundImage: `url(${logo})` }}
                                        aria-label="Yüklenen logo önizlemesi"
                                    />
                                    <span>Logo eklendi</span>
                                    <button
                                        type="button"
                                        onClick={() => setLogo(null)}
                                        aria-label="Logoyu kaldır"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ) : (
                                <label className="qr-logo-upload">
                                    <Upload size={18} aria-hidden="true" />
                                    <span>Logo yükle</span>
                                    <small>PNG, JPG veya SVG · en fazla 2 MB</small>
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                        onChange={uploadLogo}
                                    />
                                </label>
                            )}
                        </div>
                    </div>
                </div>

                <div className="qr-privacy">
                    Bilgileriniz cihazınızda işlenir ve hiçbir sunucuya gönderilmez.
                </div>
            </section>

            <aside className="qr-preview" aria-label="QR kod önizlemesi">
                <div>
                    <span className="qr-preview-label">Canlı önizleme</span>
                    <h2>QR kodunuz hazır</h2>
                    <p>Telefonunuzun kamerasıyla tarayarak test edebilirsiniz.</p>
                </div>
                <div className={`qr-canvas-wrap ${!canGenerate ? "is-empty" : ""}`}>
                    <canvas ref={canvasRef} aria-label="Oluşturulan QR kod" />
                    {!canGenerate && (
                        <div className="qr-empty">
                            <QrCode size={54} strokeWidth={1.5} />
                            <span>Başlamak için gerekli alanları doldurun</span>
                        </div>
                    )}
                </div>
                {error && <p className="qr-error" role="alert">{error}</p>}
                <div className="qr-format" aria-label="İndirme formatı">
                    <span>Dosya formatı</span>
                    <div className="qr-format-options">
                        {(["png", "svg"] as const).map((format) => (
                            <button
                                key={format}
                                type="button"
                                className={downloadFormat === format ? "is-active" : ""}
                                aria-pressed={downloadFormat === format}
                                onClick={() => setDownloadFormat(format)}
                            >
                                {format.toUpperCase()}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="qr-actions">
                    <button
                        type="button"
                        className="btn btn-primary"
                        disabled={!canGenerate}
                        onClick={downloadQr}
                    >
                        <Download size={18} />
                        {downloadFormat.toUpperCase()} indir
                    </button>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={!canGenerate}
                        onClick={copyQr}
                    >
                        {copied ? <Check size={18} /> : <Copy size={18} />}
                        {copied ? "Kopyalandı" : "Kopyala"}
                    </button>
                </div>
            </aside>
        </div>
    );
}

function Field({
    label,
    hint,
    children,
}: {
    label: string;
    hint?: string;
    children: React.ReactNode;
}) {
    return (
        <label className="qr-field">
            <span>{label}</span>
            {children}
            {hint && <small>{hint}</small>}
        </label>
    );
}
