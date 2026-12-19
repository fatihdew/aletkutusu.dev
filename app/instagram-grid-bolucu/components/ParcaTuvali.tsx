"use client";

import { useEffect, useRef } from "react";
import type { Izgara, Parca } from "../lib/geometri";
import { parcaCiz, type Kaynak } from "../lib/gorsel";

interface ParcaTuvaliProps {
    kaynak: Kaynak;
    izgara: Izgara;
    parca: Parca;
    genislik: number;
    yukseklik: number;
    profilKirpmasi?: boolean;
}

export default function ParcaTuvali({
    kaynak,
    izgara,
    parca,
    genislik,
    yukseklik,
    profilKirpmasi = false,
}: ParcaTuvaliProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (canvasRef.current) {
            parcaCiz(canvasRef.current, kaynak, izgara, parca, genislik, yukseklik, profilKirpmasi);
        }
    }, [kaynak, izgara, parca, genislik, yukseklik, profilKirpmasi]);

    return <canvas ref={canvasRef} width={genislik} height={yukseklik} aria-hidden="true" />;
}
