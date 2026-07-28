"use client";

import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import type { YillikProjeksiyon } from "../lib/hesaplamalar";
import {
    kompaktParaFormatlayici,
    paraFormatlayici,
} from "../lib/formatlayicilar";

export default function BuyumeGrafigi({
    projeksiyon,
}: {
    projeksiyon: YillikProjeksiyon[];
}) {
    return (
        <section className="fire-panel fire-chart-panel">
            <div className="fire-panel-heading is-inline">
                <div>
                    <span className="fire-step">02</span>
                    <h2>Birikim büyüme projeksiyonu</h2>
                </div>
                <span className="badge badge-category">Reel ve nominal</span>
            </div>
            <p className="fire-panel-description">
                Reel seri bugünün satın alma gücünü, nominal seri gelecekte görülecek
                hesap bakiyesini gösterir.
            </p>
            <div className="fire-chart">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={projeksiyon} margin={{ top: 12, right: 12, left: 4, bottom: 4 }}>
                        <CartesianGrid stroke="var(--color-border)" strokeDasharray="4 4" />
                        <XAxis
                            dataKey="yas"
                            tickFormatter={(deger: number) => `${Math.round(deger)} yaş`}
                            stroke="var(--color-muted)"
                            tick={{ fontSize: 12 }}
                        />
                        <YAxis
                            tickFormatter={(deger: number) =>
                                kompaktParaFormatlayici.format(deger)
                            }
                            stroke="var(--color-muted)"
                            tick={{ fontSize: 12 }}
                            width={76}
                        />
                        <Tooltip
                            formatter={(deger) => paraFormatlayici.format(Number(deger))}
                            labelFormatter={(yas) => `${yas} yaş`}
                            contentStyle={{
                                background: "var(--color-card)",
                                border: "1px solid var(--color-border)",
                                borderRadius: "12px",
                                color: "var(--color-text)",
                            }}
                        />
                        <Legend />
                        <Line
                            type="monotone"
                            dataKey="nominalBirikim"
                            name="Nominal birikim"
                            stroke="var(--color-accent)"
                            strokeWidth={2.5}
                            dot={false}
                        />
                        <Line
                            type="monotone"
                            dataKey="reelBirikim"
                            name="Reel birikim"
                            stroke="var(--color-primary)"
                            strokeWidth={3}
                            dot={false}
                        />
                        <Line
                            type="monotone"
                            dataKey="reelHedef"
                            name="FIRE hedefi"
                            stroke="#f59e0b"
                            strokeWidth={2}
                            strokeDasharray="7 5"
                            dot={false}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </section>
    );
}
