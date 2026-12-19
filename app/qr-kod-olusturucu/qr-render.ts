import type { QRCode } from "qrcode";

/** Quiet zone around the symbol, in modules. */
const MARGIN = 2;
/** The PNG / preview canvas is at least this many pixels wide. */
const TARGET_SIZE = 1024;
/** Largest side of the rasterized logo kept in memory. */
const LOGO_RASTER_LIMIT = 2048;
/** Gap kept free between the logo's visible shape and the nearest dots, in modules. */
const LOGO_GAP = 0.6;
/** Alpha (0-255) above which a logo pixel counts as visible. */
const VISIBLE_ALPHA = 8;

export type LogoSize = "small" | "medium" | "large";

/** Share of the symbol's area the logo's visible bounding box may take. */
const LOGO_AREA: Record<LogoSize, number> = {
    small: 0.05,
    medium: 0.075,
    large: 0.1,
};

export interface PreparedLogo {
    /** The uploaded file as a data URL, used as is in SVG exports. */
    src: string;
    /** Size the image is laid out at (its natural size, or 512 for SVGs without one). */
    naturalWidth: number;
    naturalHeight: number;
    /** Visible part of the image, in natural-size coordinates. */
    crop: { x: number; y: number; width: number; height: number };
    /** The visible part, rasterized at up to LOGO_RASTER_LIMIT px. */
    raster: HTMLCanvasElement;
}

export interface LogoLayout {
    /** Logo rectangle in module units, relative to the symbol's top-left module. */
    x: number;
    y: number;
    width: number;
    height: number;
    /** 1 for every module (row * size + col) left empty for the logo. */
    cleared: Uint8Array;
}

const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("image"));
        image.src = src;
    });

/** Loads a logo and trims its transparent borders so the padding in the file doesn't shrink it. */
export async function prepareLogo(src: string): Promise<PreparedLogo> {
    const image = await loadImage(src);
    const naturalWidth = image.naturalWidth || 512;
    const naturalHeight = image.naturalHeight || 512;
    const scale = Math.min(1, LOGO_RASTER_LIMIT / Math.max(naturalWidth, naturalHeight));
    const width = Math.max(1, Math.round(naturalWidth * scale));
    const height = Math.max(1, Math.round(naturalHeight * scale));

    const full = document.createElement("canvas");
    full.width = width;
    full.height = height;
    const context = full.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("canvas");
    context.drawImage(image, 0, 0, width, height);

    let left = 0;
    let top = 0;
    let right = width;
    let bottom = height;
    try {
        const { data } = context.getImageData(0, 0, width, height);
        left = width;
        top = height;
        right = 0;
        bottom = 0;
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                if (data[(y * width + x) * 4 + 3] > VISIBLE_ALPHA) {
                    if (x < left) left = x;
                    if (x >= right) right = x + 1;
                    if (y < top) top = y;
                    if (y >= bottom) bottom = y + 1;
                }
            }
        }
        if (right <= left || bottom <= top) throw new Error("empty");
    } catch (error) {
        if (error instanceof Error && error.message === "empty") throw error;
        // Pixels can't be read (e.g. a tainted SVG): keep the whole image.
        left = 0;
        top = 0;
        right = width;
        bottom = height;
    }

    const raster = document.createElement("canvas");
    raster.width = right - left;
    raster.height = bottom - top;
    raster.getContext("2d")?.drawImage(full, left, top, raster.width, raster.height, 0, 0, raster.width, raster.height);

    return {
        src,
        naturalWidth,
        naturalHeight,
        crop: {
            x: left / scale,
            y: top / scale,
            width: raster.width / scale,
            height: raster.height / scale,
        },
        raster,
    };
}

/**
 * Centers the logo on the symbol and works out which modules to leave empty. Modules are
 * cleared only where they would touch the logo's visible shape (plus a small gap), so a
 * transparent logo gets no box around it. The logo stays clear of the finder and timing
 * patterns, so error correction only has to make up for the data modules it covers.
 */
export function layoutLogo(qr: QRCode, logo: PreparedLogo, size: LogoSize): LogoLayout {
    const count = qr.modules.size;
    const aspect = logo.raster.width / logo.raster.height;
    const area = LOGO_AREA[size] * count * count;
    let width = Math.sqrt(area * aspect);
    let height = Math.sqrt(area / aspect);
    const maxSpan = Math.min(count * 0.42, count - 16 - LOGO_GAP * 2);
    const fit = Math.min(1, maxSpan / width, maxSpan / height);
    width *= fit;
    height *= fit;
    const x = (count - width) / 2;
    const y = (count - height) / 2;

    // Logo alpha at 8 px per module, to test each module against the logo's shape.
    const perModule = 8;
    const maskWidth = Math.max(1, Math.round(width * perModule));
    const maskHeight = Math.max(1, Math.round(height * perModule));
    const mask = document.createElement("canvas");
    mask.width = maskWidth;
    mask.height = maskHeight;
    const context = mask.getContext("2d", { willReadFrequently: true });
    const cleared = new Uint8Array(count * count);
    if (!context) return { x, y, width, height, cleared };
    context.drawImage(logo.raster, 0, 0, maskWidth, maskHeight);
    let alpha: Uint8ClampedArray;
    try {
        alpha = context.getImageData(0, 0, maskWidth, maskHeight).data;
    } catch {
        alpha = new Uint8ClampedArray(maskWidth * maskHeight * 4).fill(255);
    }

    const firstRow = Math.max(0, Math.floor(y - LOGO_GAP));
    const lastRow = Math.min(count - 1, Math.ceil(y + height + LOGO_GAP) - 1);
    const firstCol = Math.max(0, Math.floor(x - LOGO_GAP));
    const lastCol = Math.min(count - 1, Math.ceil(x + width + LOGO_GAP) - 1);
    const toMask = (value: number, max: number) =>
        Math.max(0, Math.min(max, Math.round(value * perModule)));

    for (let row = firstRow; row <= lastRow; row++) {
        const top = toMask(row - LOGO_GAP - y, maskHeight);
        const bottom = toMask(row + 1 + LOGO_GAP - y, maskHeight);
        for (let col = firstCol; col <= lastCol; col++) {
            const left = toMask(col - LOGO_GAP - x, maskWidth);
            const right = toMask(col + 1 + LOGO_GAP - x, maskWidth);
            let touches = false;
            for (let my = top; my < bottom && !touches; my++) {
                for (let mx = left; mx < right; mx++) {
                    if (alpha[(my * maskWidth + mx) * 4 + 3] > VISIBLE_ALPHA * 3) {
                        touches = true;
                        break;
                    }
                }
            }
            if (touches) cleared[row * count + col] = 1;
        }
    }

    return { x, y, width, height, cleared };
}

interface RenderOptions {
    dark: string;
    light: string;
    logo: PreparedLogo | null;
    layout: LogoLayout | null;
}

/** Draws the symbol at full resolution; CSS scales the canvas down for the preview. */
export function drawQr(canvas: HTMLCanvasElement, qr: QRCode, { dark, light, logo, layout }: RenderOptions) {
    const count = qr.modules.size;
    const total = count + MARGIN * 2;
    const moduleSize = Math.ceil(TARGET_SIZE / total);
    const size = total * moduleSize;
    canvas.width = size;
    canvas.height = size;

    const context = canvas.getContext("2d");
    if (!context) return;
    context.fillStyle = light;
    context.fillRect(0, 0, size, size);

    // One path for all dark modules, so neighbours join without hairline seams.
    context.fillStyle = dark;
    context.beginPath();
    for (let row = 0; row < count; row++) {
        for (let col = 0; col < count; col++) {
            if (qr.modules.get(row, col) && !layout?.cleared[row * count + col]) {
                context.rect((col + MARGIN) * moduleSize, (row + MARGIN) * moduleSize, moduleSize, moduleSize);
            }
        }
    }
    context.fill();

    if (logo && layout) {
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = "high";
        context.drawImage(
            logo.raster,
            (layout.x + MARGIN) * moduleSize,
            (layout.y + MARGIN) * moduleSize,
            layout.width * moduleSize,
            layout.height * moduleSize
        );
    }
}

const escapeAttribute = (value: string) =>
    value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

/** Builds the same symbol as an SVG; the logo keeps the uploaded file's own quality. */
export function buildQrSvg(qr: QRCode, { dark, light, logo, layout }: RenderOptions) {
    const count = qr.modules.size;
    const total = count + MARGIN * 2;
    let path = "";
    for (let row = 0; row < count; row++) {
        for (let col = 0; col < count; col++) {
            if (qr.modules.get(row, col) && !layout?.cleared[row * count + col]) {
                path += `M${col + MARGIN} ${row + MARGIN}h1v1h-1z`;
            }
        }
    }

    let logoMarkup = "";
    if (logo && layout) {
        const href = escapeAttribute(logo.src);
        const { crop } = logo;
        logoMarkup =
            `<svg x="${layout.x + MARGIN}" y="${layout.y + MARGIN}" width="${layout.width}" height="${layout.height}" ` +
            `viewBox="${crop.x} ${crop.y} ${crop.width} ${crop.height}" preserveAspectRatio="none">` +
            `<image href="${href}" xlink:href="${href}" width="${logo.naturalWidth}" height="${logo.naturalHeight}"/></svg>`;
    }

    return (
        `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ` +
        `viewBox="0 0 ${total} ${total}" width="1024" height="1024">` +
        `<rect width="${total}" height="${total}" fill="${light}"/>` +
        `<path fill="${dark}" shape-rendering="crispEdges" d="${path}"/>` +
        `${logoMarkup}</svg>`
    );
}
