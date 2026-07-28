import { CheckCircle2, CircleDashed } from "lucide-react";
import type { FireKategorisi } from "../lib/hesaplamalar";
import { paraFormatlayici } from "../lib/formatlayicilar";

export default function FireKategorileri({
    kategoriler,
}: {
    kategoriler: FireKategorisi[];
}) {
    return (
        <section className="fire-panel">
            <div className="fire-panel-heading">
                <div>
                    <span className="fire-step">04</span>
                    <h2>FIRE kategorileri</h2>
                </div>
                <p>Farklı yaşam hedeflerinin ihtiyaç duyduğu sermayeyi karşılaştır.</p>
            </div>
            <div className="fire-category-grid">
                {kategoriler.map((kategori) => (
                    <article className="fire-category-card" key={kategori.ad}>
                        <div className="fire-category-top">
                            <span
                                className={`fire-category-status ${
                                    kategori.ulasildi ? "is-reached" : ""
                                }`}
                            >
                                {kategori.ulasildi ? (
                                    <CheckCircle2 size={17} />
                                ) : (
                                    <CircleDashed size={17} />
                                )}
                                {kategori.ulasildi ? "Ulaşıldı" : "Devam ediyor"}
                            </span>
                        </div>
                        <h3>{kategori.ad}</h3>
                        <p>{kategori.aciklama}</p>
                        <strong>{paraFormatlayici.format(kategori.hedefSermaye)}</strong>
                        <small>{kategori.ekBilgi}</small>
                    </article>
                ))}
            </div>
        </section>
    );
}
