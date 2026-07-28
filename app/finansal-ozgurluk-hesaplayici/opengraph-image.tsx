import { ImageResponse } from "next/og";

export const alt =
    "aletkutusu.dev Finansal Özgürlük Hesaplayıcısı — FIRE hedefini hesapla";
export const size = {
    width: 1200,
    height: 630,
};
export const contentType = "image/png";

export default function Image() {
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
                                ÜCRETSİZ FİNANS ARACI
                            </div>
                            <div
                                style={{
                                    display: "flex",
                                    marginTop: 22,
                                    fontSize: 62,
                                    fontWeight: 800,
                                    lineHeight: 1.05,
                                    letterSpacing: -3,
                                }}
                            >
                                Finansal Özgürlük Hesaplayıcısı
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
                                FIRE hedefini ve özgürlüğe kalan süreyi bugünün satın
                                alma gücüyle gör.
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                alignItems: "flex-end",
                                gap: 13,
                                width: 260,
                                height: 220,
                                padding: "28px 24px",
                                border: "1px solid #e2e8f0",
                                borderRadius: 28,
                                background: "rgba(255,255,255,0.82)",
                                boxShadow: "0 20px 45px rgba(37,99,235,0.14)",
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
                        <div style={{ display: "flex" }}>
                            Reel getiri · FIRE kategorileri · Duyarlılık analizi
                        </div>
                        <div style={{ display: "flex", color: "#2563eb", fontWeight: 700 }}>
                            aletkutusu.dev
                        </div>
                    </div>
                </div>
            </div>
        ),
        size
    );
}
