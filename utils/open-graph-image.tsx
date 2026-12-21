import { ImageResponse } from "next/og";

export const openGraphImageSize = {
    width: 1200,
    height: 630,
};

type OpenGraphVisual =
    | "tools"
    | "qr"
    | "chart"
    | "grid"
    | "password"
    | "bmi"
    | "units"
    | "markdown"
    | "pdf"
    | "calorie"
    | "bodyfat";

type OpenGraphImageOptions = {
    badge: string;
    title: string;
    description: string;
    features: string[];
    visual: OpenGraphVisual;
};

function ToolsVisual() {
    return (
        <div
            style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 14,
                width: 228,
                height: 228,
                padding: 23,
            }}
        >
            {["#2563eb", "#60a5fa", "#93c5fd", "#2563eb"].map(
                (background, index) => (
                    <div
                        key={`${background}-${index}`}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: 84,
                            height: 84,
                            borderRadius: 22,
                            color: index === 0 || index === 3 ? "#ffffff" : "#2563eb",
                            background,
                            fontSize: 34,
                            fontWeight: 800,
                        }}
                    >
                        {["A", "#", "%", "+"][index]}
                    </div>
                )
            )}
        </div>
    );
}

function QrVisual() {
    const cells = [
        0, 1, 2, 4, 6, 7, 8, 9, 11, 13, 15, 17, 18, 19, 20, 22, 24, 25, 26, 28,
        30, 32, 33, 35, 36, 37, 38, 40, 42, 43, 44, 46, 48,
    ];

    return (
        <div
            style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 7,
                width: 231,
                height: 231,
                padding: 21,
                background: "#ffffff",
            }}
        >
            {Array.from({ length: 49 }, (_, index) => (
                <div
                    key={index}
                    style={{
                        display: "flex",
                        width: 21,
                        height: 21,
                        borderRadius: 4,
                        background: cells.includes(index) ? "#2563eb" : "transparent",
                    }}
                />
            ))}
        </div>
    );
}

function ChartVisual() {
    return (
        <div
            style={{
                display: "flex",
                alignItems: "flex-end",
                gap: 13,
                width: 260,
                height: 220,
                padding: "28px 24px",
            }}
        >
            {[55, 88, 126, 170].map((height, index) => (
                <div
                    key={height}
                    style={{
                        display: "flex",
                        width: 38,
                        height,
                        borderRadius: "10px 10px 4px 4px",
                        background:
                            index === 3
                                ? "#2563eb"
                                : `rgba(37,99,235,${0.25 + index * 0.16})`,
                    }}
                />
            ))}
        </div>
    );
}

/** A landscape cut into six 3:4 posts, with the first post to share marked. */
function GridVisual() {
    const ridgeHeights = [30, 44, 36];

    return (
        <div
            style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 6,
                width: 198,
                height: 172,
            }}
        >
            {Array.from({ length: 6 }, (_, index) => {
                const topRow = index < 3;
                return (
                    <div
                        key={index}
                        style={{
                            position: "relative",
                            display: "flex",
                            width: 62,
                            height: 83,
                            overflow: "hidden",
                            borderRadius: 8,
                            background: topRow
                                ? "linear-gradient(180deg, #0f172a, #2563eb)"
                                : "linear-gradient(180deg, #2563eb, #93c5fd)",
                        }}
                    >
                        {index === 2 && (
                            <div
                                style={{
                                    position: "absolute",
                                    top: 30,
                                    left: 14,
                                    display: "flex",
                                    width: 30,
                                    height: 30,
                                    borderRadius: 999,
                                    background: "#dbeafe",
                                }}
                            />
                        )}
                        {!topRow && (
                            <div
                                style={{
                                    position: "absolute",
                                    right: 0,
                                    bottom: 0,
                                    left: 0,
                                    display: "flex",
                                    height: ridgeHeights[index - 3],
                                    background: "#1e3a8a",
                                }}
                            />
                        )}
                        {index === 5 && (
                            <div
                                style={{
                                    position: "absolute",
                                    top: 6,
                                    left: 6,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: 24,
                                    height: 24,
                                    border: "2px solid #ffffff",
                                    borderRadius: 999,
                                    color: "#ffffff",
                                    background: "#2563eb",
                                    fontSize: 13,
                                    fontWeight: 800,
                                }}
                            >
                                1
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

/** A generated password with a full strength meter under it. */
function PasswordVisual() {
    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                gap: 18,
                width: 224,
            }}
        >
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: 66,
                    borderRadius: 16,
                    color: "#ffffff",
                    background: "#0f172a",
                    fontSize: 27,
                    fontWeight: 700,
                    letterSpacing: 2,
                }}
            >
                k7#Qm!x2Rp
            </div>
            <div style={{ display: "flex", gap: 8 }}>
                {[0, 1, 2, 3].map((index) => (
                    <div
                        key={index}
                        style={{
                            display: "flex",
                            flex: 1,
                            height: 10,
                            borderRadius: 999,
                            background: "#2563eb",
                        }}
                    />
                ))}
            </div>
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    color: "#64748b",
                    fontSize: 17,
                    fontWeight: 600,
                }}
            >
                <div style={{ display: "flex" }}>Güç</div>
                <div style={{ display: "flex", color: "#2563eb", fontWeight: 800 }}>
                    Çok güçlü
                </div>
            </div>
        </div>
    );
}

/** A BMI value over the colour-coded category scale, with its marker. */
function BmiVisual() {
    const segments = [
        { color: "#0ea5e9", width: 23 },
        { color: "#22c55e", width: 43 },
        { color: "#f59e0b", width: 33 },
        { color: "#f97316", width: 33 },
        { color: "#ef4444", width: 33 },
        { color: "#b91c1c", width: 33 },
    ];

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: 224,
            }}
        >
            <div
                style={{
                    display: "flex",
                    color: "#15803d",
                    fontSize: 64,
                    fontWeight: 800,
                    letterSpacing: -3,
                    lineHeight: 1,
                }}
            >
                22,9
            </div>
            <div
                style={{
                    display: "flex",
                    marginTop: 10,
                    padding: "5px 14px",
                    borderRadius: 999,
                    color: "#15803d",
                    background: "rgba(34,197,94,0.15)",
                    fontSize: 17,
                    fontWeight: 700,
                }}
            >
                Normal kilolu
            </div>
            <div
                style={{
                    position: "relative",
                    display: "flex",
                    width: 198,
                    marginTop: 24,
                }}
            >
                <div
                    style={{
                        display: "flex",
                        width: 198,
                        height: 12,
                        overflow: "hidden",
                        borderRadius: 999,
                    }}
                >
                    {segments.map((segment) => (
                        <div
                            key={segment.color}
                            style={{
                                display: "flex",
                                width: segment.width,
                                height: 12,
                                background: segment.color,
                            }}
                        />
                    ))}
                </div>
                <div
                    style={{
                        position: "absolute",
                        top: -5,
                        left: 52,
                        display: "flex",
                        width: 8,
                        height: 22,
                        border: "2px solid #ffffff",
                        borderRadius: 999,
                        background: "#0f172a",
                    }}
                />
            </div>
        </div>
    );
}

/** Two values in different units with a swap arrow between them. */
function UnitsVisual() {
    const box = (value: string, unit: string, highlighted: boolean) => (
        <div
            style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                width: 214,
                padding: "14px 18px",
                borderRadius: 16,
                border: highlighted ? "2px solid #2563eb" : "1px solid #e2e8f0",
                background: highlighted ? "rgba(37,99,235,0.08)" : "#f8fafc",
            }}
        >
            <div
                style={{
                    display: "flex",
                    color: highlighted ? "#2563eb" : "#0f172a",
                    fontSize: 32,
                    fontWeight: 800,
                    letterSpacing: -1,
                }}
            >
                {value}
            </div>
            <div style={{ display: "flex", color: "#64748b", fontSize: 20, fontWeight: 700 }}>
                {unit}
            </div>
        </div>
    );

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 10,
            }}
        >
            {box("1", "km", false)}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 40,
                    height: 40,
                    borderRadius: 999,
                    color: "#ffffff",
                    background: "#2563eb",
                }}
            >
                <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" />
                </svg>
            </div>
            {box("0,6214", "mi", true)}
        </div>
    );
}

/** Markdown source on top, its rendered result below. */
function MarkdownVisual() {
    const mono = { display: "flex", fontFamily: "monospace", fontSize: 16, lineHeight: 1.5 };
    const muted = "#94a3b8";

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                width: 250,
                overflow: "hidden",
                borderRadius: 18,
                border: "1px solid #e2e8f0",
                background: "#ffffff",
            }}
        >
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    padding: "14px 18px",
                    background: "#f8fafc",
                    borderBottom: "1px solid #e2e8f0",
                    color: "#334155",
                }}
            >
                <div style={mono}>
                    <span style={{ color: muted }}>#&nbsp;</span>Başlık
                </div>
                <div style={mono}>
                    <span style={{ color: muted }}>**</span>kalın
                    <span style={{ color: muted }}>**</span>&nbsp;metin
                </div>
                <div style={mono}>
                    <span style={{ color: muted }}>-&nbsp;</span>liste
                </div>
            </div>
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                    padding: "14px 18px 18px",
                    color: "#0f172a",
                }}
            >
                <div style={{ display: "flex", fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>
                    Başlık
                </div>
                <div style={{ display: "flex", fontSize: 17 }}>
                    <span style={{ fontWeight: 800 }}>kalın</span>&nbsp;metin
                </div>
                <div style={{ display: "flex", alignItems: "center", fontSize: 17 }}>
                    <div
                        style={{
                            display: "flex",
                            width: 7,
                            height: 7,
                            marginRight: 10,
                            borderRadius: 999,
                            background: "#2563eb",
                        }}
                    />
                    liste
                </div>
            </div>
        </div>
    );
}

/** Office file badges flowing into a PDF document. */
function PdfVisual() {
    const kaynak = (etiket: string, renk: string) => (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 76,
                height: 40,
                borderRadius: 10,
                color: "#ffffff",
                background: renk,
                fontSize: 17,
                fontWeight: 800,
                letterSpacing: 0.5,
            }}
        >
            {etiket}
        </div>
    );

    return (
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {kaynak("DOCX", "#2563eb")}
                {kaynak("PPTX", "#ea580c")}
                {kaynak("XLSX", "#16a34a")}
            </div>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    width: 118,
                    height: 150,
                    padding: "16px 14px",
                    borderRadius: 14,
                    border: "1px solid #e2e8f0",
                    background: "#ffffff",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        alignSelf: "flex-start",
                        padding: "4px 10px",
                        borderRadius: 8,
                        color: "#ffffff",
                        background: "#dc2626",
                        fontSize: 18,
                        fontWeight: 800,
                    }}
                >
                    PDF
                </div>
                {[90, 76, 84, 60].map((genislik) => (
                    <div
                        key={genislik}
                        style={{
                            display: "flex",
                            width: genislik,
                            height: 7,
                            marginTop: 12,
                            borderRadius: 999,
                            background: "#e2e8f0",
                        }}
                    />
                ))}
            </div>
        </div>
    );
}

/** A daily calorie figure over its protein, fat and carbohydrate split. */
function CalorieVisual() {
    const makrolar = [
        { ad: "Protein", renk: "#2563eb", genislik: 50 },
        { ad: "Yağ", renk: "#f59e0b", genislik: 60 },
        { ad: "Karb.", renk: "#22c55e", genislik: 88 },
    ];

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: 224,
            }}
        >
            <div
                style={{
                    display: "flex",
                    color: "#0f172a",
                    fontSize: 60,
                    fontWeight: 800,
                    letterSpacing: -3,
                    lineHeight: 1,
                }}
            >
                2.150
            </div>
            <div
                style={{
                    display: "flex",
                    marginTop: 8,
                    color: "#64748b",
                    fontSize: 18,
                    fontWeight: 700,
                }}
            >
                kcal / gün
            </div>
            <div
                style={{
                    display: "flex",
                    width: 198,
                    height: 12,
                    marginTop: 22,
                    overflow: "hidden",
                    borderRadius: 999,
                }}
            >
                {makrolar.map((makro) => (
                    <div
                        key={makro.ad}
                        style={{
                            display: "flex",
                            width: makro.genislik,
                            height: 12,
                            background: makro.renk,
                        }}
                    />
                ))}
            </div>
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    width: 198,
                    marginTop: 12,
                    color: "#64748b",
                    fontSize: 15,
                    fontWeight: 700,
                }}
            >
                {makrolar.map((makro) => (
                    <div key={makro.ad} style={{ display: "flex", alignItems: "center" }}>
                        <div
                            style={{
                                display: "flex",
                                width: 9,
                                height: 9,
                                marginRight: 6,
                                borderRadius: 999,
                                background: makro.renk,
                            }}
                        />
                        {makro.ad}
                    </div>
                ))}
            </div>
        </div>
    );
}

/** A body fat percentage with its fat and lean mass split, over the category scale. */
function BodyFatVisual() {
    const segments = [
        { color: "#0ea5e9", width: 21 },
        { color: "#14b8a6", width: 42 },
        { color: "#22c55e", width: 21 },
        { color: "#f59e0b", width: 37 },
        { color: "#ef4444", width: 77 },
    ];

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: 224,
            }}
        >
            <div
                style={{
                    display: "flex",
                    color: "#15803d",
                    fontSize: 60,
                    fontWeight: 800,
                    letterSpacing: -3,
                    lineHeight: 1,
                }}
            >
                %15,8
            </div>
            <div
                style={{
                    display: "flex",
                    marginTop: 10,
                    padding: "5px 14px",
                    borderRadius: 999,
                    color: "#15803d",
                    background: "rgba(34,197,94,0.15)",
                    fontSize: 17,
                    fontWeight: 700,
                }}
            >
                Fit
            </div>
            <div
                style={{
                    position: "relative",
                    display: "flex",
                    width: 198,
                    marginTop: 22,
                }}
            >
                <div
                    style={{
                        display: "flex",
                        width: 198,
                        height: 12,
                        overflow: "hidden",
                        borderRadius: 999,
                    }}
                >
                    {segments.map((segment) => (
                        <div
                            key={segment.color}
                            style={{
                                display: "flex",
                                width: segment.width,
                                height: 12,
                                background: segment.color,
                            }}
                        />
                    ))}
                </div>
                <div
                    style={{
                        position: "absolute",
                        top: -5,
                        left: 72,
                        display: "flex",
                        width: 8,
                        height: 22,
                        border: "2px solid #ffffff",
                        borderRadius: 999,
                        background: "#0f172a",
                    }}
                />
            </div>
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    width: 198,
                    marginTop: 14,
                    color: "#64748b",
                    fontSize: 15,
                    fontWeight: 700,
                }}
            >
                <div style={{ display: "flex" }}>Yağ 12,6 kg</div>
                <div style={{ display: "flex" }}>Yağsız 67,4 kg</div>
            </div>
        </div>
    );
}

function Visual({ type }: { type: OpenGraphVisual }) {
    if (type === "qr") return <QrVisual />;
    if (type === "chart") return <ChartVisual />;
    if (type === "grid") return <GridVisual />;
    if (type === "password") return <PasswordVisual />;
    if (type === "bmi") return <BmiVisual />;
    if (type === "units") return <UnitsVisual />;
    if (type === "markdown") return <MarkdownVisual />;
    if (type === "pdf") return <PdfVisual />;
    if (type === "calorie") return <CalorieVisual />;
    if (type === "bodyfat") return <BodyFatVisual />;
    return <ToolsVisual />;
}

export function createOpenGraphImage({
    badge,
    title,
    description,
    features,
    visual,
}: OpenGraphImageOptions) {
    return new ImageResponse(
        (
            <div
                style={{
                    position: "relative",
                    display: "flex",
                    width: "100%",
                    height: "100%",
                    overflow: "hidden",
                    color: "#0f172a",
                    background: "#f8fafc",
                    fontFamily: "sans-serif",
                }}
            >
                <div
                    style={{
                        position: "absolute",
                        top: -240,
                        left: -100,
                        display: "flex",
                        width: 760,
                        height: 760,
                        borderRadius: 999,
                        background:
                            "radial-gradient(circle, rgba(37,99,235,0.25) 0%, rgba(37,99,235,0) 68%)",
                    }}
                />
                <div
                    style={{
                        position: "absolute",
                        right: -170,
                        bottom: -310,
                        display: "flex",
                        width: 760,
                        height: 760,
                        borderRadius: 999,
                        background:
                            "radial-gradient(circle, rgba(96,165,250,0.25) 0%, rgba(96,165,250,0) 68%)",
                    }}
                />

                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        width: "100%",
                        padding: "64px 72px",
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 16,
                            fontSize: 25,
                            fontWeight: 700,
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: 52,
                                height: 52,
                                borderRadius: 16,
                                color: "#ffffff",
                                background: "linear-gradient(135deg, #2563eb, #60a5fa)",
                            }}
                        >
                            A
                        </div>
                        aletkutusu.dev
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 60 }}>
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                width: 720,
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignSelf: "flex-start",
                                    padding: "8px 16px",
                                    border: "1px solid rgba(37,99,235,0.2)",
                                    borderRadius: 999,
                                    color: "#2563eb",
                                    background: "rgba(37,99,235,0.08)",
                                    fontSize: 18,
                                    fontWeight: 700,
                                }}
                            >
                                {badge}
                            </div>
                            <div
                                style={{
                                    display: "flex",
                                    marginTop: 22,
                                    fontSize: title.length > 38 ? 58 : 62,
                                    fontWeight: 800,
                                    lineHeight: 1.05,
                                    letterSpacing: -3,
                                }}
                            >
                                {title}
                            </div>
                            <div
                                style={{
                                    display: "flex",
                                    marginTop: 20,
                                    color: "#64748b",
                                    fontSize: 27,
                                    lineHeight: 1.35,
                                }}
                            >
                                {description}
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: 276,
                                height: 244,
                                border: "1px solid #e2e8f0",
                                borderRadius: 28,
                                overflow: "hidden",
                                background: "rgba(255,255,255,0.82)",
                                boxShadow: "0 20px 45px rgba(37,99,235,0.14)",
                            }}
                        >
                            <Visual type={visual} />
                        </div>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            paddingTop: 24,
                            borderTop: "1px solid #e2e8f0",
                            color: "#64748b",
                            fontSize: 20,
                        }}
                    >
                        <div style={{ display: "flex" }}>{features.join(" · ")}</div>
                        <div style={{ display: "flex", color: "#2563eb", fontWeight: 700 }}>
                            aletkutusu.dev
                        </div>
                    </div>
                </div>
            </div>
        ),
        openGraphImageSize
    );
}
