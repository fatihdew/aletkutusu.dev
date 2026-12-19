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
import {
    buildQrSvg,
    drawQr,
    eyePath,
    layoutLogo,
    modulesPath,
    prepareLogo,
    type EyeStyle,
    type LogoSize,
    type ModuleStyle,
    type PreparedLogo,
} from "./qr-render";

type QrType = "link" | "text" | "contact" | "wifi";
type DownloadFormat = "png" | "svg";

const logoSizes: { id: LogoSize; label: string }[] = [
    { id: "small", label: "Küçük" },
    { id: "medium", label: "Orta" },
    { id: "large", label: "Büyük" },
];

interface ShapeOption<T extends string> {
    id: T;
    label: string;
    /** Preview icon path, drawn with the same code as the QR code itself. */
    path: string;
}

// A small pattern that shows how each module style joins neighbours.
const samplePattern = ["110", "101", "011"];
const sampleIsDark = (row: number, col: number) => samplePattern[row]?.[col] === "1";

const moduleStyles: ShapeOption<ModuleStyle>[] = (
    [
        ["square", "Kare"],
        ["rounded", "Yuvarlak"],
        ["dots", "Nokta"],
    ] as const
).map(([id, label]) => ({ id, label, path: modulesPath(sampleIsDark, 3, 3, id) }));

const eyeStyles: ShapeOption<EyeStyle>[] = (
    [
        ["square", "Kare"],
        ["rounded", "Yuvarlak"],
        ["circle", "Daire"],
    ] as const
).map(([id, label]) => ({ id, label, path: eyePath(0, 0, id) }));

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
    const [logo, setLogo] = useState<PreparedLogo | null>(null);
    const [logoSize, setLogoSize] = useState<LogoSize>("medium");
    const [moduleStyle, setModuleStyle] = useState<ModuleStyle>("square");
    const [eyeStyle, setEyeStyle] = useState<EyeStyle>("square");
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

    // A logo hides some modules, so it needs the highest error correction level.
    const qr = useMemo(() => {
        if (!canGenerate) return null;
        try {
            return QRCode.create(value, { errorCorrectionLevel: logo ? "H" : "M" });
        } catch {
            return null;
        }
    }, [canGenerate, logo, value]);

    const logoLayout = useMemo(
        () => (qr && logo ? layoutLogo(qr, logo, logoSize) : null),
        [logo, logoSize, qr]
    );

    const renderOptions = {
        dark: darkColor,
        light: lightColor,
        style: { modules: moduleStyle, eyes: eyeStyle },
        logo,
        layout: logoLayout,
    };

    useEffect(() => {
        if (!canvasRef.current || !qr) return;
        drawQr(canvasRef.current, qr, {
            dark: darkColor,
            light: lightColor,
            style: { modules: moduleStyle, eyes: eyeStyle },
            logo,
            layout: logoLayout,
        });
    }, [darkColor, eyeStyle, lightColor, logo, logoLayout, moduleStyle, qr]);

    const shownError =
        error ||
        (canGenerate && !qr
            ? "QR kod oluşturulamadı. İçerik bir QR koda sığmayacak kadar uzun olabilir."
            : "");

    function uploadLogo(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            setError("Logo dosyası 2 MB'dan küçük olmalıdır.");
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            prepareLogo(String(reader.result))
                .then((prepared) => {
                    setLogo(prepared);
                    setError("");
                })
                .catch((reason: unknown) =>
                    setError(
                        reason instanceof Error && reason.message === "empty"
                            ? "Logoda görünen bir alan yok; görsel tamamen saydam."
                            : "Logo açılamadı. PNG, JPG, WebP veya SVG bir dosya seçin."
                    )
                );
        };
        reader.readAsDataURL(file);
    }

    async function downloadQr() {
        const canvas = canvasRef.current;
        if (!canvas || !qr) return;

        if (downloadFormat === "svg") {
            try {
                const svg = buildQrSvg(qr, renderOptions);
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
        if (!canvas || !qr || !navigator.clipboard?.write) return;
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
                        <ShapePicker
                            label="Desen şekli"
                            options={moduleStyles}
                            value={moduleStyle}
                            onChange={setModuleStyle}
                            viewBox="-0.15 -0.15 3.3 3.3"
                        />
                        <ShapePicker
                            label="Köşe şekli"
                            options={eyeStyles}
                            value={eyeStyle}
                            onChange={setEyeStyle}
                            viewBox="-0.25 -0.25 7.5 7.5"
                        />
                        <div className="qr-logo-control">
                            <span>Merkez logosu</span>
                            {logo ? (
                                <>
                                    <div className="qr-logo-selected">
                                        <span
                                            className="qr-logo-thumb"
                                            style={{ backgroundImage: `url(${logo.src})` }}
                                            aria-label="Yüklenen logo önizlemesi"
                                        />
                                        <span>Logo eklendi</span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setLogo(null);
                                                setError("");
                                            }}
                                            aria-label="Logoyu kaldır"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                    <div className="qr-logo-size">
                                        <span>Logo boyutu</span>
                                        <div
                                            className="qr-format-options is-three"
                                            role="group"
                                            aria-label="Logo boyutu"
                                        >
                                            {logoSizes.map(({ id, label }) => (
                                                <button
                                                    key={id}
                                                    type="button"
                                                    className={logoSize === id ? "is-active" : ""}
                                                    aria-pressed={logoSize === id}
                                                    onClick={() => setLogoSize(id)}
                                                >
                                                    {label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <label className="qr-logo-upload">
                                    <Upload size={18} aria-hidden="true" />
                                    <span>Logo yükle</span>
                                    <small>
                                        PNG, JPG veya SVG · en fazla 2 MB · saydam PNG en iyi
                                        sonucu verir
                                    </small>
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
                {shownError && (
                    <p className="qr-error" role="alert">
                        {shownError}
                    </p>
                )}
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
                        disabled={!qr}
                        onClick={downloadQr}
                    >
                        <Download size={18} />
                        {downloadFormat.toUpperCase()} indir
                    </button>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={!qr}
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

function ShapePicker<T extends string>({
    label,
    options,
    value,
    onChange,
    viewBox,
}: {
    label: string;
    options: ShapeOption<T>[];
    value: T;
    onChange: (value: T) => void;
    viewBox: string;
}) {
    return (
        <div className="qr-shape-control">
            <span>{label}</span>
            <div className="qr-shape-options" role="group" aria-label={label}>
                {options.map((option) => (
                    <button
                        key={option.id}
                        type="button"
                        className={value === option.id ? "is-active" : ""}
                        aria-pressed={value === option.id}
                        onClick={() => onChange(option.id)}
                    >
                        <svg viewBox={viewBox} aria-hidden="true">
                            <path fillRule="evenodd" d={option.path} />
                        </svg>
                        {option.label}
                    </button>
                ))}
            </div>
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
