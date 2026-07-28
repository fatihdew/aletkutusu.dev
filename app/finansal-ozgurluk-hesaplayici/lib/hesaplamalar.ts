export interface HesaplayiciGirdileri {
    guncelYas: number;
    hedefEmeklilikYasi?: number;
    guncelBirikim: number;
    aylikGelir: number;
    aylikZorunluGider: number;
    aylikEkTasarruf: number;
    aylikYariZamanliGelir?: number;
    yillikBeklenenGetiri: number;
    yillikBeklenenEnflasyon: number;
    cekimOrani: 3 | 3.5 | 4 | 5;
}

export interface YillikProjeksiyon {
    yil: number;
    yas: number;
    nominalBirikim: number;
    reelBirikim: number;
    nominalHedef: number;
    reelHedef: number;
}

export interface FireKategorisi {
    ad: "Lean FIRE" | "Coast FIRE" | "Barista FIRE" | "Fat FIRE";
    aciklama: string;
    hedefSermaye: number;
    ulasildi: boolean;
    ekBilgi: string;
}

export interface DuyarlilikSenaryosu {
    etiket: string;
    tur: "getiri" | "tasarruf" | "temel";
    deger: number;
    hedefAy: number | null;
    temelSenaryoyaFarkAy: number | null;
}

export interface HesaplamaSonucu {
    aylikNetTasarruf: number;
    tasarrufOrani: number;
    yillikGider: number;
    reelGetiri: number;
    gerekliSermaye: number;
    dortKuralHedefi: number;
    muhafazakarHedef: number;
    hedefAy: number | null;
    hedefYil: number | null;
    hedefTarih: Date | null;
    hedefYas: number | null;
    projeksiyon: YillikProjeksiyon[];
    kategoriler: FireKategorisi[];
    duyarlilik: DuyarlilikSenaryosu[];
    enEtkiliDegisken: string;
    coastFire: {
        uygun: boolean;
        hedefYas: number;
        hedefYastaBirikim: number;
        bugunGerekenTutar: number;
    };
}

interface SimulasyonSonucu {
    hedefAy: number | null;
    projeksiyon: YillikProjeksiyon[];
}

const MAKSIMUM_AY = 80 * 12;

function guvenliSayi(deger: number, minimum = 0): number {
    return Number.isFinite(deger) ? Math.max(minimum, deger) : minimum;
}

export function reelGetiriHesapla(
    nominalYuzde: number,
    enflasyonYuzde: number
): number {
    // Fisher denklemi: reel getiri = (1 + nominal) / (1 + enflasyon) - 1
    const nominal = guvenliSayi(nominalYuzde) / 100;
    const enflasyon = guvenliSayi(enflasyonYuzde) / 100;
    return (1 + nominal) / (1 + enflasyon) - 1;
}

export function gerekliSermayeHesapla(
    aylikGider: number,
    cekimOrani: number
): number {
    // Hedef sermaye = yıllık gider / güvenli çekim oranı.
    return (guvenliSayi(aylikGider) * 12) / (guvenliSayi(cekimOrani, 0.1) / 100);
}

function projeksiyonOlustur(
    girdiler: HesaplayiciGirdileri,
    gerekliSermaye: number
): SimulasyonSonucu {
    const nominalYillik = guvenliSayi(girdiler.yillikBeklenenGetiri) / 100;
    const enflasyonYillik = guvenliSayi(girdiler.yillikBeklenenEnflasyon) / 100;
    const reelYillik = reelGetiriHesapla(
        girdiler.yillikBeklenenGetiri,
        girdiler.yillikBeklenenEnflasyon
    );

    // Efektif yıllık oranlar aylık bileşik oranlara dönüştürülür.
    const nominalAylik = Math.pow(1 + nominalYillik, 1 / 12) - 1;
    const enflasyonAylik = Math.pow(1 + enflasyonYillik, 1 / 12) - 1;
    const reelAylik = Math.pow(Math.max(0.000001, 1 + reelYillik), 1 / 12) - 1;
    const aylikTasarruf = Math.max(
        0,
        girdiler.aylikGelir -
            girdiler.aylikZorunluGider +
            girdiler.aylikEkTasarruf
    );

    let nominalBirikim = guvenliSayi(girdiler.guncelBirikim);
    let reelBirikim = nominalBirikim;
    let hedefAy: number | null = reelBirikim >= gerekliSermaye ? 0 : null;
    const projeksiyon: YillikProjeksiyon[] = [
        {
            yil: 0,
            yas: girdiler.guncelYas,
            nominalBirikim,
            reelBirikim,
            nominalHedef: gerekliSermaye,
            reelHedef: gerekliSermaye,
        },
    ];

    for (let ay = 1; ay <= MAKSIMUM_AY; ay += 1) {
        // Katkının ay sonunda yapıldığı varsayımıyla aylık bileşik büyüme.
        nominalBirikim = nominalBirikim * (1 + nominalAylik) + aylikTasarruf;
        reelBirikim = reelBirikim * (1 + reelAylik) + aylikTasarruf;
        const nominalHedef = gerekliSermaye * Math.pow(1 + enflasyonAylik, ay);

        if (hedefAy === null && reelBirikim >= gerekliSermaye) {
            hedefAy = ay;
        }

        if (ay % 12 === 0) {
            projeksiyon.push({
                yil: ay / 12,
                yas: girdiler.guncelYas + ay / 12,
                nominalBirikim,
                reelBirikim,
                nominalHedef,
                reelHedef: gerekliSermaye,
            });
        }

        if (hedefAy !== null && ay >= Math.max(hedefAy, 10 * 12) && ay % 12 === 0) {
            break;
        }
    }

    return { hedefAy, projeksiyon };
}

function hedefTarihiOlustur(hedefAy: number | null): Date | null {
    if (hedefAy === null) return null;
    const tarih = new Date();
    tarih.setMonth(tarih.getMonth() + hedefAy);
    return tarih;
}

function coastFireHesapla(
    girdiler: HesaplayiciGirdileri,
    gerekliSermaye: number,
    varsayilanHedefYas: number
): HesaplamaSonucu["coastFire"] {
    const hedefYas = Math.max(
        girdiler.guncelYas,
        girdiler.hedefEmeklilikYasi ?? varsayilanHedefYas
    );
    const kalanYil = Math.max(0, hedefYas - girdiler.guncelYas);
    const reelGetiri = reelGetiriHesapla(
        girdiler.yillikBeklenenGetiri,
        girdiler.yillikBeklenenEnflasyon
    );
    const buyumeKatsayisi = Math.pow(Math.max(0.000001, 1 + reelGetiri), kalanYil);
    const hedefYastaBirikim = girdiler.guncelBirikim * buyumeKatsayisi;
    const bugunGerekenTutar = gerekliSermaye / buyumeKatsayisi;

    return {
        uygun: hedefYastaBirikim >= gerekliSermaye,
        hedefYas,
        hedefYastaBirikim,
        bugunGerekenTutar,
    };
}

function temelHesapla(girdiler: HesaplayiciGirdileri): Omit<
    HesaplamaSonucu,
    "duyarlilik" | "enEtkiliDegisken"
> {
    const yillikGider = guvenliSayi(girdiler.aylikZorunluGider) * 12;
    const gerekliSermaye = gerekliSermayeHesapla(
        girdiler.aylikZorunluGider,
        girdiler.cekimOrani
    );
    const dortKuralHedefi = yillikGider * 25;
    // %3 muhafazakâr kuralı yaklaşık 33 yıllık gider hedefler.
    const muhafazakarHedef = yillikGider * 33;
    const aylikNetTasarruf = Math.max(
        0,
        girdiler.aylikGelir -
            girdiler.aylikZorunluGider +
            girdiler.aylikEkTasarruf
    );
    const simulasyon = projeksiyonOlustur(girdiler, gerekliSermaye);
    const hedefYil =
        simulasyon.hedefAy === null ? null : simulasyon.hedefAy / 12;
    const hedefYas =
        hedefYil === null ? null : girdiler.guncelYas + hedefYil;
    const varsayilanCoastYasi = Math.ceil(hedefYas ?? girdiler.guncelYas + 30);
    const coastFire = coastFireHesapla(
        girdiler,
        gerekliSermaye,
        varsayilanCoastYasi
    );

    const leanHedef = gerekliSermayeHesapla(
        girdiler.aylikZorunluGider * 0.75,
        4
    );
    const fatHedef = gerekliSermayeHesapla(
        girdiler.aylikZorunluGider * 1.75,
        4
    );
    const yariZamanliGelir = guvenliSayi(girdiler.aylikYariZamanliGelir ?? 0);
    const baristaGiderAcigi = Math.max(
        0,
        girdiler.aylikZorunluGider - yariZamanliGelir
    );
    const baristaHedef = gerekliSermayeHesapla(
        baristaGiderAcigi,
        girdiler.cekimOrani
    );
    const birikim = guvenliSayi(girdiler.guncelBirikim);

    const kategoriler: FireKategorisi[] = [
        {
            ad: "Lean FIRE",
            aciklama:
                "Daha düşük harcama ve sade bir yaşam tarzıyla finansal özgürlüğe daha erken ulaşmayı hedefler. İsteğe bağlı harcamaların azaltıldığı, temel ihtiyaçlara odaklanan senaryodur.",
            hedefSermaye: leanHedef,
            ulasildi: birikim >= leanHedef,
            ekBilgi:
                "Hesaplama, aylık giderinizin %75'i ve klasik %4 çekim oranı üzerinden yapılır.",
        },
        {
            ad: "Coast FIRE",
            aciklama:
                "Bugünkü birikiminiz hedef yaşınıza kadar kendi kendine büyüyerek emeklilik sermayesine ulaşıyorsa yeni yatırım katkısı yapmanız gerekmez. Bu süreçte günlük giderlerinizi çalışarak karşılamaya devam edersiniz.",
            hedefSermaye: coastFire.bugunGerekenTutar,
            ulasildi: coastFire.uygun,
            ekBilgi: `${coastFire.hedefYas} yaş hedefi ve reel bileşik getiri esas alındı; yeni katkı eklenmedi.`,
        },
        {
            ad: "Barista FIRE",
            aciklama:
                "Tam zamanlı çalışmayı bırakıp daha esnek veya yarı zamanlı bir işten gelir elde etmeyi amaçlar. Bu gelir giderlerin bir kısmını, yatırım portföyü ise kalan kısmını karşılar.",
            hedefSermaye: baristaHedef,
            ulasildi: birikim >= baristaHedef,
            ekBilgi: `Aylık ${yariZamanliGelir.toLocaleString("tr-TR")} ₺ yarı zamanlı gelir giderlerden düşülerek hedef hesaplandı.`,
        },
        {
            ad: "Fat FIRE",
            aciklama:
                "Seyahat, hobiler ve daha yüksek yaşam standardından vazgeçmeden finansal özgürlük hedefler. Daha büyük güvenlik payı sunduğu için ulaşılması gereken sermaye daha yüksektir.",
            hedefSermaye: fatHedef,
            ulasildi: birikim >= fatHedef,
            ekBilgi:
                "Konforlu yaşam gideri, mevcut aylık giderinizin 1,75 katı ve %4 çekim oranıyla hesaplanır.",
        },
    ];

    return {
        aylikNetTasarruf,
        tasarrufOrani:
            girdiler.aylikGelir > 0
                ? (aylikNetTasarruf / girdiler.aylikGelir) * 100
                : 0,
        yillikGider,
        reelGetiri: reelGetiriHesapla(
            girdiler.yillikBeklenenGetiri,
            girdiler.yillikBeklenenEnflasyon
        ),
        gerekliSermaye,
        dortKuralHedefi,
        muhafazakarHedef,
        hedefAy: simulasyon.hedefAy,
        hedefYil,
        hedefTarih: hedefTarihiOlustur(simulasyon.hedefAy),
        hedefYas,
        projeksiyon: simulasyon.projeksiyon,
        kategoriler,
        coastFire,
    };
}

export function finansalOzgurlukHesapla(
    girdiler: HesaplayiciGirdileri
): HesaplamaSonucu {
    const temel = temelHesapla(girdiler);
    const senaryoGirdileri: Array<{
        etiket: string;
        tur: DuyarlilikSenaryosu["tur"];
        deger: number;
        girdiler: HesaplayiciGirdileri;
    }> = [
        {
            etiket: "Temel senaryo",
            tur: "temel",
            deger: 0,
            girdiler,
        },
        {
            etiket: "Getiri −2 puan",
            tur: "getiri",
            deger: -2,
            girdiler: {
                ...girdiler,
                yillikBeklenenGetiri: Math.max(
                    0,
                    girdiler.yillikBeklenenGetiri - 2
                ),
            },
        },
        {
            etiket: "Getiri +2 puan",
            tur: "getiri",
            deger: 2,
            girdiler: {
                ...girdiler,
                yillikBeklenenGetiri: girdiler.yillikBeklenenGetiri + 2,
            },
        },
        ...[-1000, -500, 500, 1000].map((fark) => ({
            etiket: `Aylık tasarruf ${fark > 0 ? "+" : "−"}${Math.abs(fark)} ₺`,
            tur: "tasarruf" as const,
            deger: fark,
            girdiler: {
                ...girdiler,
                aylikEkTasarruf: Math.max(0, girdiler.aylikEkTasarruf + fark),
            },
        })),
    ];

    const duyarlilik = senaryoGirdileri.map((senaryo) => {
        const sonuc = temelHesapla(senaryo.girdiler);
        return {
            etiket: senaryo.etiket,
            tur: senaryo.tur,
            deger: senaryo.deger,
            hedefAy: sonuc.hedefAy,
            temelSenaryoyaFarkAy:
                sonuc.hedefAy === null || temel.hedefAy === null
                    ? null
                    : sonuc.hedefAy - temel.hedefAy,
        };
    });

    const hizlandiranlar = duyarlilik.filter(
        (senaryo) =>
            senaryo.tur !== "temel" &&
            senaryo.temelSenaryoyaFarkAy !== null &&
            senaryo.temelSenaryoyaFarkAy < 0
    );
    const enEtkili = hizlandiranlar.sort(
        (a, b) =>
            (a.temelSenaryoyaFarkAy ?? 0) - (b.temelSenaryoyaFarkAy ?? 0)
    )[0];

    return {
        ...temel,
        duyarlilik,
        enEtkiliDegisken: enEtkili?.etiket ?? "Mevcut girdilerle hızlandıran senaryo yok",
    };
}
