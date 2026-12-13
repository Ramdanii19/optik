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
}

export function calculateFramePosition(
  landmarks: FacePoint[],
  canvasWidth: number,
  canvasHeight: number,
  options: OverlayOptions
): FramePosition | null {
  const leftEye = landmarks[33];
  const rightEye = landmarks[263];

  if (!leftEye || !rightEye) {
    return null;
  }

  const leftX = leftEye.x * canvasWidth;
  const leftY = leftEye.y * canvasHeight;

  const rightX = rightEye.x * canvasWidth;
  const rightY = rightEye.y * canvasHeight;

  const dx = rightX - leftX;
  const dy = rightY - leftY;

  const distance = Math.hypot(dx, dy);

  if (!Number.isFinite(distance) || distance <= 0) {
    return null;
  }

  return {
    x: (leftX + rightX) / 2,
    y: (leftY + rightY) / 2 + options.offsetY,
    width: distance * 1.4 * options.scale,
    angle: Math.atan2(dy, dx),
  };
}

export function drawFrameOverlay(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  position: FramePosition
) {
  if (
    !image.complete ||
    !image.naturalWidth ||
    !image.naturalHeight
  ) {
    return;
  }

  const height =
    position.width *
    (image.naturalHeight / image.naturalWidth);

  context.save();

  context.translate(position.x, position.y);
  context.rotate(position.angle);

  context.drawImage(
    image,
    -position.width / 2,
    -height / 2,
    position.width,
    height
  );

  context.restore();
}