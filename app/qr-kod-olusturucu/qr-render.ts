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

/** Radius of a dot in the "dots" style, in modules (0.5 would make neighbours touch). */
const DOT_RADIUS = 0.45;

export type LogoSize = "small" | "medium" | "large";
export type ModuleStyle = "square" | "rounded" | "dots";
export type EyeStyle = "square" | "rounded" | "circle";

export interface QrStyle {
    modules: ModuleStyle;
    eyes: EyeStyle;
}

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

/** Rounds path coordinates so float noise doesn't bloat the path data. */
const n = (value: number) => Math.round(value * 1000) / 1000;

/** Path for one dark module with its top-left corner at (x, y), drawn clockwise. */
function moduleShape(
    x: number,
    y: number,
    style: ModuleStyle,
    top: boolean,
    right: boolean,
    bottom: boolean,
    left: boolean
) {
    if (style === "square") return `M${x} ${y}h1v1h-1z`;
    if (style === "dots") {
        const r = DOT_RADIUS;
        return `M${n(x + 0.5 - r)} ${n(y + 0.5)}a${r} ${r} 0 1 1 ${n(r * 2)} 0a${r} ${r} 0 1 1 ${n(-r * 2)} 0z`;
    }
    // "rounded": a corner is rounded only where neither side has a neighbour, so runs of
    // modules flow into each other and a lone module becomes a circle.
    const r = 0.5;
    const topLeft = !top && !left;
    const topRight = !top && !right;
    const bottomRight = !bottom && !right;
    const bottomLeft = !bottom && !left;
    let path = `M${x} ${n(y + (topLeft ? r : 0))}`;
    if (topLeft) path += `A${r} ${r} 0 0 1 ${n(x + r)} ${y}`;
    path += `H${n(x + 1 - (topRight ? r : 0))}`;
    if (topRight) path += `A${r} ${r} 0 0 1 ${x + 1} ${n(y + r)}`;
    path += `V${n(y + 1 - (bottomRight ? r : 0))}`;
    if (bottomRight) path += `A${r} ${r} 0 0 1 ${n(x + 1 - r)} ${y + 1}`;
    path += `H${n(x + (bottomLeft ? r : 0))}`;
    if (bottomLeft) path += `A${r} ${r} 0 0 1 ${x} ${n(y + 1 - r)}`;
    return `${path}z`;
}

/**
 * Path data for the dark modules of a grid, one module per unit, shifted by `offset`.
 * `isDark` must return false outside the grid.
 */
export function modulesPath(
    isDark: (row: number, col: number) => boolean,
    rows: number,
    cols: number,
    style: ModuleStyle,
    offset = 0
) {
    let path = "";
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            if (!isDark(row, col)) continue;
            path += moduleShape(
                col + offset,
                row + offset,
                style,
                isDark(row - 1, col),
                isDark(row, col + 1),
                isDark(row + 1, col),
                isDark(row, col - 1)
            );
        }
    }
    return path;
}

const squarePath = (x: number, y: number, size: number, r: number) =>
    r <= 0
        ? `M${x} ${y}h${size}v${size}h${-size}z`
        : `M${n(x + r)} ${y}H${n(x + size - r)}A${r} ${r} 0 0 1 ${x + size} ${n(y + r)}` +
          `V${n(y + size - r)}A${r} ${r} 0 0 1 ${n(x + size - r)} ${y + size}` +
          `H${n(x + r)}A${r} ${r} 0 0 1 ${x} ${n(y + size - r)}V${n(y + r)}A${r} ${r} 0 0 1 ${n(x + r)} ${y}z`;

const circlePath = (cx: number, cy: number, r: number) =>
    `M${n(cx - r)} ${cy}a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1 ${-r * 2} 0z`;

/**
 * Path data for a square ring pattern with a solid centre: a 7x7 finder pattern ("eye") or a
 * 5x5 alignment pattern, top-left corner at (x, y). Fill it with the even-odd rule so the
 * ring stays hollow.
 */
function ringPattern(x: number, y: number, size: 7 | 5, style: EyeStyle) {
    if (style === "circle") {
        const c = size / 2;
        return circlePath(x + c, y + c, c) + circlePath(x + c, y + c, c - 1) + circlePath(x + c, y + c, c - 2);
    }
    const outer = style === "rounded" ? (size === 7 ? 2.25 : 1.5) : 0;
    const centre = style === "rounded" ? (size === 7 ? 1 : 0.35) : 0;
    return (
        squarePath(x, y, size, outer) +
        squarePath(x + 1, y + 1, size - 2, Math.max(0, outer - 1)) +
        squarePath(x + 2, y + 2, size - 4, centre)
    );
}

/** Path data for one finder pattern ("eye") with its top-left corner at (x, y). */
export const eyePath = (x: number, y: number, style: EyeStyle) => ringPattern(x, y, 7, style);

/** Centre (row, col) of every alignment pattern in a symbol of this version (ISO 18004 table). */
function alignmentCentres(version: number): [number, number][] {
    if (version < 2) return [];
    const size = version * 4 + 17;
    const perSide = Math.floor(version / 7) + 2;
    const step = size === 145 ? 26 : Math.ceil((size - 13) / (perSide * 2 - 2)) * 2;
    const coords = [size - 7];
    for (let i = 1; i < perSide - 1; i++) coords.push(coords[i - 1] - step);
    coords.push(6);
    coords.reverse();

    const last = coords.length - 1;
    const centres: [number, number][] = [];
    coords.forEach((row, i) =>
        coords.forEach((col, j) => {
            // The three corners already hold finder patterns.
            if ((i === 0 && (j === 0 || j === last)) || (i === last && j === 0)) return;
            centres.push([row, col]);
        })
    );
    return centres;
}

/**
 * The symbol as two paths in module units, quiet zone included: the modules (fill nonzero)
 * and the finder and alignment patterns (fill even-odd). Those patterns are drawn as solid
 * shapes whatever the module style, because scanners locate and straighten the code by them:
 * broken into dots they can stop a scanner from reading it.
 */
function symbolPaths(qr: QRCode, layout: LogoLayout | null, style: QrStyle) {
    const count = qr.modules.size;
    const pattern = new Uint8Array(count * count);
    const mark = (top: number, left: number, size: number) => {
        for (let row = top; row < top + size; row++) pattern.fill(1, row * count + left, row * count + left + size);
    };

    let patterns = "";
    for (const [top, left] of [
        [0, 0],
        [0, count - 7],
        [count - 7, 0],
    ]) {
        mark(top, left, 7);
        patterns += ringPattern(left + MARGIN, top + MARGIN, 7, style.eyes);
    }
    for (const [row, col] of alignmentCentres(qr.version)) {
        // A pattern the logo cuts into keeps its remaining modules as ordinary dots.
        let covered = false;
        for (let r = row - 2; r <= row + 2 && !covered; r++) {
            for (let c = col - 2; c <= col + 2; c++) {
                if (layout?.cleared[r * count + c]) covered = true;
            }
        }
        if (covered) continue;
        mark(row - 2, col - 2, 5);
        patterns += ringPattern(col - 2 + MARGIN, row - 2 + MARGIN, 5, style.eyes);
    }

    const isDark = (row: number, col: number) =>
        row >= 0 &&
        col >= 0 &&
        row < count &&
        col < count &&
        Boolean(qr.modules.get(row, col)) &&
        !layout?.cleared[row * count + col] &&
        !pattern[row * count + col];

    return {
        modules: modulesPath(isDark, count, count, style.modules, MARGIN),
        patterns,
    };
}

interface RenderOptions {
    dark: string;
    light: string;
    style: QrStyle;
    logo: PreparedLogo | null;
    layout: LogoLayout | null;
}

/** Draws the symbol at full resolution; CSS scales the canvas down for the preview. */
export function drawQr(
    canvas: HTMLCanvasElement,
    qr: QRCode,
    { dark, light, style, logo, layout }: RenderOptions
) {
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

    // The same path data as the SVG export, filled at one module per `moduleSize` pixels.
    // Each part is a single path, so neighbouring modules join without hairline seams.
    const paths = symbolPaths(qr, layout, style);
    context.save();
    context.scale(moduleSize, moduleSize);
    context.fillStyle = dark;
    context.fill(new Path2D(paths.modules));
    context.fill(new Path2D(paths.patterns), "evenodd");
    context.restore();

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
export function buildQrSvg(qr: QRCode, { dark, light, style, logo, layout }: RenderOptions) {
    const total = qr.modules.size + MARGIN * 2;
    const paths = symbolPaths(qr, layout, style);
    // Straight-edged parts render crisp; curved ones need anti-aliasing.
    const crisp = (straight: boolean) => (straight ? ` shape-rendering="crispEdges"` : "");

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
        `<path fill="${dark}"${crisp(style.modules === "square")} d="${paths.modules}"/>` +
        `<path fill="${dark}" fill-rule="evenodd"${crisp(style.eyes === "square")} d="${paths.patterns}"/>` +
        `${logoMarkup}</svg>`
    );
}
