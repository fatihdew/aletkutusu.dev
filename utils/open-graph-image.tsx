import { ImageResponse } from "next/og";

export const openGraphImageSize = {
    width: 1200,
    height: 630,
};

type OpenGraphVisual = "tools" | "qr" | "chart";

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

function Visual({ type }: { type: OpenGraphVisual }) {
    if (type === "qr") return <QrVisual />;
    if (type === "chart") return <ChartVisual />;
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
