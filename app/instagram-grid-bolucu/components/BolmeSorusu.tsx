"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import {
    EN_COK_BOLME,
    gecerli,
    izgaraHesapla,
    sinirla,
    varsayilanYerlesim,
    yuzdeMetni,
} from "../lib/geometri";
import type { Kaynak } from "../lib/gorsel";

const SECENEKLER = [
    [2, 1],
    [3, 1],
    [3, 2],
    [3, 3],
] as const;

const bolmeSayisi = (deger: string) =>
    sinirla(Math.round(Number(deger)) || 1, 1, EN_COK_BOLME);

interface BolmeSorusuProps {
    kaynak: Kaynak;
    onSec: (sutun: number, satir: number) => void;
    onKapat: () => void;
}

export default function BolmeSorusu({ kaynak, onSec, onKapat }: BolmeSorusuProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const onerilenRef = useRef<HTMLButtonElement>(null);
    const [sutun, setSutun] = useState("3");
    const [satir, setSatir] = useState("4");

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (!dialog.open) dialog.showModal();
        onerilenRef.current?.focus();
    }, []);

    const secenekler = SECENEKLER.map(([s, r]) => ({
        sutun: s,
        satir: r,
        izgara: izgaraHesapla(kaynak, { sutun: s, satir: r, ...varsayilanYerlesim() }),
    }));
    // Profilde bütün görünen (3 sütunlu) seçeneklerden görseli en çok kullananı öner.
    const onerilen = secenekler
        .filter((secenek) => secenek.sutun === 3 && gecerli(secenek.izgara))
        .reduce<(typeof secenekler)[number] | null>(
            (enIyi, secenek) =>
                !enIyi || secenek.izgara.kullanim > enIyi.izgara.kullanim ? secenek : enIyi,
            null
        );
    const ozelToplam = (Number(sutun) || 0) * (Number(satir) || 0);

    return (
        <dialog
            ref={dialogRef}
            className="ig-dialog"
            aria-labelledby="ig-soru-baslik"
            onClose={onKapat}
        >
            <div className="ig-dialog-head">
                <h2 id="ig-soru-baslik">Bu görsel kaça bölünsün?</h2>
                <button
                    type="button"
                    className="icon-btn"
                    aria-label="Kapat"
                    onClick={() => dialogRef.current?.close()}
                >
                    <X size={18} aria-hidden="true" />
                </button>
            </div>
            <p className="ig-sub">
                {kaynak.w} × {kaynak.h} px. Parçalar 3:4 hazırlanır. Sonraki adımda ızgarayı
                kaydırıp alanı seçebilirsiniz.
            </p>

            <div className="ig-choices">
                {secenekler.map((secenek) => {
                    const enIyi = secenek === onerilen;
                    return (
                        <button
                            key={`${secenek.sutun}x${secenek.satir}`}
                            ref={enIyi ? onerilenRef : undefined}
                            type="button"
                            className={enIyi ? "is-best" : undefined}
                            disabled={!gecerli(secenek.izgara)}
                            onClick={() => onSec(secenek.sutun, secenek.satir)}
                        >
                            <strong>
                                {secenek.sutun * secenek.satir} parça{enIyi ? " · önerilen" : ""}
                            </strong>
                            <small>
                                {secenek.sutun} sütun × {secenek.satir} satır
                            </small>
                            <small>görselin {yuzdeMetni(secenek.izgara.kullanim)} kullanılır</small>
                            {secenek.sutun !== 3 && <small>Profilde bütün görünmez</small>}
                        </button>
                    );
                })}
            </div>

            <form
                className="ig-custom"
                onSubmit={(olay) => {
                    olay.preventDefault();
                    onSec(bolmeSayisi(sutun), bolmeSayisi(satir));
                }}
            >
                <label>
                    <span className="ig-sub">Sütun</span>
                    <input
                        type="number"
                        min={1}
                        max={EN_COK_BOLME}
                        value={sutun}
                        onChange={(olay) => setSutun(olay.target.value)}
                        required
                    />
                </label>
                <label>
                    <span className="ig-sub">Satır</span>
                    <input
                        type="number"
                        min={1}
                        max={EN_COK_BOLME}
                        value={satir}
                        onChange={(olay) => setSatir(olay.target.value)}
                        required
                    />
                </label>
                <button type="submit" className="btn btn-secondary">
                    {ozelToplam ? `${ozelToplam} parçaya böl` : "Böl"}
                </button>
            </form>
        </dialog>
    );
}
