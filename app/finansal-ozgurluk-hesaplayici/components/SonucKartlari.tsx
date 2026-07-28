import { CalendarDays, Landmark, Timer, TrendingUp } from "lucide-react";
import type { HesaplamaSonucu } from "../lib/hesaplamalar";
import {
    paraFormatlayici,
    sureFormatla,
    yuzdeFormatlayici,
} from "../lib/formatlayicilar";

export default function SonucKartlari({ sonuc }: { sonuc: HesaplamaSonucu }) {
    const hedefTarih = sonuc.hedefTarih
        ? new Intl.DateTimeFormat("tr-TR", {
              month: "long",
              year: "numeric",
          }).format(sonuc.hedefTarih)
        : "Hedef ufuk dışında";

    return (
        <section className="fire-results" aria-live="polite">
            <article className="fire-result-card is-primary">
                <span className="fire-result-icon">
                    <CalendarDays size={20} />
                </span>
                <span className="fire-result-label">Tahmini FIRE tarihi</span>
                <strong>{hedefTarih}</strong>
                <small>
                    {sonuc.hedefYas
                        ? `Yaklaşık ${yuzdeFormatlayici.format(sonuc.hedefYas)} yaşında`
                        : "80 yıllık projeksiyonda hedefe ulaşılamıyor"}
                </small>
            </article>
            <article className="fire-result-card">
                <span className="fire-result-icon">
                    <Landmark size={20} />
                </span>
                <span className="fire-result-label">Gereken sermaye</span>
                <strong>{paraFormatlayici.format(sonuc.gerekliSermaye)}</strong>
                <small>Seçilen güvenli çekim oranına göre</small>
            </article>
            <article className="fire-result-card">
                <span className="fire-result-icon">
                    <Timer size={20} />
                </span>
                <span className="fire-result-label">Kalan süre</span>
                <strong>{sureFormatla(sonuc.hedefAy)}</strong>
                <small>Aylık bileşik büyüme simülasyonu</small>
            </article>
            <article className="fire-result-card">
                <span className="fire-result-icon">
                    <TrendingUp size={20} />
                </span>
                <span className="fire-result-label">Reel yıllık getiri</span>
                <strong>%{yuzdeFormatlayici.format(sonuc.reelGetiri * 100)}</strong>
                <small>
                    Tasarruf oranı: %{yuzdeFormatlayici.format(sonuc.tasarrufOrani)}
                </small>
            </article>
        </section>
    );
}
