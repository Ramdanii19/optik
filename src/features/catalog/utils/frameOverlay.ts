
export interface FacePoint {
    x: number;
    y: number;
    z?: number;
}

export interface OverlayOptions {
    scale: number;
    offsetY: number;
}

export interface FramePosition {
    x: number;
    y: number;
    width: number;
    angle: number;

    yaw?: number;
    pitch?: number;
    scaleX?: number;
    scaleY?: number;
    anchorY?: number;
}

// ========================================
// KONFIGURASI OVERLAY
// ========================================

const FRAME_WIDTH_RATIO = 1.4;

const MIN_YAW_SCALE = 0.65;

const MAX_YAW = Math.PI / 3;

const MAX_PITCH = Math.PI / 4;

const FRAME_ANCHOR_Y = 0.4;

// ========================================
// HELPER
// ========================================

function clamp(
    value: number,
    min: number,
    max: number
): number {
    return Math.min(
        max,
        Math.max(min, value)
    );
}

function isValidPoint(
    point: FacePoint | undefined
): point is FacePoint {
    return Boolean(
        point &&
        Number.isFinite(point.x) &&
        Number.isFinite(point.y)
    );
}

function getDepth(point: FacePoint): number {
    return (
        typeof point.z === "number" &&
        Number.isFinite(point.z)
    )
        ? point.z
        : 0;
}

function toPixel(
    point: FacePoint,
    canvasWidth: number,
    canvasHeight: number
) {
    return {
        x: point.x * canvasWidth,
        y: point.y * canvasHeight,
        z: getDepth(point) * canvasWidth,
    };
}

// ========================================
// HITUNG POSISI KACAMATA
// ========================================

export function calculateFramePosition(
    landmarks: FacePoint[],
    canvasWidth: number,
    canvasHeight: number,
    options: OverlayOptions
): FramePosition | null {

    // VALIDASI UKURAN CANVAS

    if (
        !Number.isFinite(canvasWidth) ||
        !Number.isFinite(canvasHeight) ||
        canvasWidth <= 0 ||
        canvasHeight <= 0
    ) {
        return null;
    }

    // ========================================
    // LANDMARK WAJAH MEDIAPIPE
    // ========================================

    const leftEye = landmarks[33];

    const rightEye = landmarks[263];

    const leftInnerEye = landmarks[133];

    const rightInnerEye = landmarks[362];

    const noseBridge = landmarks[168];

    const noseTip = landmarks[1];

    // ========================================
    // VALIDASI LANDMARK UTAMA
    // ========================================

    if (
        !isValidPoint(leftEye) ||
        !isValidPoint(rightEye)
    ) {
        return null;
    }

    const left = toPixel(
        leftEye,
        canvasWidth,
        canvasHeight
    );

    const right = toPixel(
        rightEye,
        canvasWidth,
        canvasHeight
    );

    // ========================================
    // JARAK ANTARA MATA
    // ========================================

    const dx = right.x - left.x;

    const dy = right.y - left.y;

    const dz = right.z - left.z;

    const eyeDistance = Math.hypot(dx, dy);

    if (
        !Number.isFinite(eyeDistance) ||
        eyeDistance <= 1
    ) {
        return null;
    }

    // ========================================
    // ROTASI KEPALA KE SAMPING (ROLL)
    // ========================================

    const angle = Math.atan2(dy, dx);

    // ========================================
    // ROTASI KEPALA KIRI / KANAN (YAW)
    // ========================================

    const yaw = clamp(
        Math.atan2(dz, eyeDistance),
        -MAX_YAW,
        MAX_YAW
    );

    const depthDistance = Math.hypot(
        dx,
        dy,
        dz
    );

    // ========================================
    // ROTASI KEPALA ATAS / BAWAH (PITCH)
    // ========================================

    let pitch = 0;

    if (
        isValidPoint(noseBridge) &&
        isValidPoint(noseTip)
    ) {
        const bridge = toPixel(
            noseBridge,
            canvasWidth,
            canvasHeight
        );

        const tip = toPixel(
            noseTip,
            canvasWidth,
            canvasHeight
        );

        const noseDistance = Math.hypot(
            tip.x - bridge.x,
            tip.y - bridge.y
        );

        if (noseDistance > 1) {
            pitch = clamp(
                Math.atan2(
                    tip.z - bridge.z,
                    noseDistance
                ),
                -MAX_PITCH,
                MAX_PITCH
            );
        }
    }

    // ========================================
    // TITIK TENGAH MATA
    // ========================================

    let centerX =
        (left.x + right.x) / 2;

    let centerY =
        (left.y + right.y) / 2;

    // Gunakan titik mata bagian dalam
    // untuk membantu menentukan posisi bridge.

    if (
        isValidPoint(leftInnerEye) &&
        isValidPoint(rightInnerEye)
    ) {
        const innerLeft = toPixel(
            leftInnerEye,
            canvasWidth,
            canvasHeight
        );

        const innerRight = toPixel(
            rightInnerEye,
            canvasWidth,
            canvasHeight
        );

        const innerCenterX =
            (innerLeft.x + innerRight.x) / 2;

        const innerCenterY =
            (innerLeft.y + innerRight.y) / 2;

        centerX =
            centerX * 0.7 +
            innerCenterX * 0.3;

        centerY =
            centerY * 0.7 +
            innerCenterY * 0.3;
    }

    // ========================================
    // PENYESUAIAN POSISI BRIDGE HIDUNG
    // ========================================

    if (isValidPoint(noseBridge)) {
        const bridge = toPixel(
            noseBridge,
            canvasWidth,
            canvasHeight
        );

        centerX =
            centerX * 0.75 +
            bridge.x * 0.25;

        centerY =
            centerY * 0.85 +
            bridge.y * 0.15;
    }

    // ========================================
    // VALIDASI PENGATURAN MANUAL
    // ========================================

    const scale = Number.isFinite(options.scale)
        ? clamp(options.scale, 0.2, 3)
        : 1;

    const offsetY =
        Number.isFinite(options.offsetY)
            ? options.offsetY
            : 0;

    // ========================================
    // UKURAN KACAMATA OTOMATIS
    // ========================================

    const width =
        depthDistance *
        FRAME_WIDTH_RATIO *
        scale;

    if (
        !Number.isFinite(width) ||
        width <= 0
    ) {
        return null;
    }

    // ========================================
    // PENYESUAIAN PERSPEKTIF
    // ========================================

    const scaleX = clamp(
        Math.cos(yaw),
        MIN_YAW_SCALE,
        1
    );

    const scaleY = clamp(
        1 - Math.abs(pitch) * 0.08,
        0.9,
        1
    );

    // ========================================
    // HASIL POSISI OVERLAY
    // ========================================

    return {
        x: centerX,

        y: centerY + offsetY,

        width,

        angle,

        yaw,

        pitch,

        scaleX,

        scaleY,

        anchorY: FRAME_ANCHOR_Y,
    };
}

// ========================================
// GAMBAR ASSET KACAMATA KE CANVAS
// ========================================

export function drawFrameOverlay(
    context: CanvasRenderingContext2D,
    image: HTMLImageElement,
    position: FramePosition
) {

    // VALIDASI ASSET PNG

    if (
        !image.complete ||
        image.naturalWidth <= 0 ||
        image.naturalHeight <= 0
    ) {
        return;
    }

    // VALIDASI POSISI

    if (
        !Number.isFinite(position.x) ||
        !Number.isFinite(position.y) ||
        !Number.isFinite(position.width) ||
        !Number.isFinite(position.angle) ||
        position.width <= 0
    ) {
        return;
    }

    // ========================================
    // PERTAHANKAN RASIO ASSET ASLI
    // ========================================

    const aspectRatio =
        image.naturalHeight /
        image.naturalWidth;

    const width = position.width;

    const height = width * aspectRatio;

    const scaleX =
        typeof position.scaleX === "number" &&
        Number.isFinite(position.scaleX)
            ? clamp(position.scaleX, 0.65, 1)
            : 1;

    const scaleY =
        typeof position.scaleY === "number" &&
        Number.isFinite(position.scaleY)
            ? clamp(position.scaleY, 0.9, 1)
            : 1;

    const anchorY =
        typeof position.anchorY === "number" &&
        Number.isFinite(position.anchorY)
            ? clamp(position.anchorY, 0, 1)
            : 0.5;

    // ========================================
    // RENDER OVERLAY
    // ========================================

    context.save();

    try {
        context.imageSmoothingEnabled = true;

        context.imageSmoothingQuality = "high";

        // Pindahkan asset ke posisi wajah.

        context.translate(
            position.x,
            position.y
        );

        // Ikuti kemiringan kepala.

        context.rotate(position.angle);

        // Sesuaikan perspektif ketika
        // kepala menoleh.

        context.scale(
            scaleX,
            scaleY
        );

        // Gambar asset PNG transparan.

        context.drawImage(
            image,

            -width / 2,

            -height * anchorY,

            width,

            height
        );

    } finally {
        context.restore();
    }
}
