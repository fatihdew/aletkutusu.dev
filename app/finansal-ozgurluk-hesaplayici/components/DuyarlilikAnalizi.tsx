import { Gauge, Sparkles } from "lucide-react";
import type { HesaplamaSonucu } from "../lib/hesaplamalar";
import { sureFormatla } from "../lib/formatlayicilar";

export default function DuyarlilikAnalizi({
    sonuc,
}: {
    sonuc: HesaplamaSonucu;
}) {
    return (
        <section className="fire-panel">
            <div className="fire-panel-heading is-inline">
                <div>
                    <span className="fire-step">03</span>
                    <h2>Duyarlılık analizi</h2>
                </div>
                <Gauge size={22} className="fire-heading-icon" />
            </div>
            <p className="fire-panel-description">
                Tek bir değişken değiştiğinde hedef sürenin nasıl etkilendiğini
                karşılaştır.
            </p>
            <div className="fire-sensitivity-list">
                {sonuc.duyarlilik.map((senaryo) => (
                    <div
                        className={`fire-sensitivity-row ${
                            senaryo.tur === "temel" ? "is-base" : ""
                        }`}
                        key={senaryo.etiket}
                    >
                        <span>{senaryo.etiket}</span>
                        <strong>{sureFormatla(senaryo.hedefAy)}</strong>
                        <small>
                            {senaryo.temelSenaryoyaFarkAy === null ||
                            senaryo.temelSenaryoyaFarkAy === 0
                                ? "Referans"
                                : senaryo.temelSenaryoyaFarkAy < 0
                                  ? `${sureFormatla(Math.abs(senaryo.temelSenaryoyaFarkAy))} erken`
                                  : `${sureFormatla(senaryo.temelSenaryoyaFarkAy)} geç`}
                        </small>
                    </div>
                ))}
            </div>
            <div className="fire-insight">
                <Sparkles size={18} aria-hidden="true" />
                <p>
                    <span>En güçlü hızlandırıcı</span>
                    <strong>{sonuc.enEtkiliDegisken}</strong>
                </p>
            </div>
        </section>
    );
}
