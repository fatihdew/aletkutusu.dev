export const paraFormatlayici = new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
});

export const kompaktParaFormatlayici = new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    notation: "compact",
    maximumFractionDigits: 1,
});

export const yuzdeFormatlayici = new Intl.NumberFormat("tr-TR", {
    maximumFractionDigits: 1,
});

export function sureFormatla(ay: number | null): string {
    if (ay === null) return "80+ yıl";
    if (ay === 0) return "Hedefe ulaşıldı";
    const yil = Math.floor(ay / 12);
    const kalanAy = ay % 12;
    return [yil > 0 && `${yil} yıl`, kalanAy > 0 && `${kalanAy} ay`]
        .filter(Boolean)
        .join(" ");
}
