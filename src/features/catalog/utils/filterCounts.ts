import type { Frame } from "@/features/catalog/data/frames";

export function toggleFilterValue(list: string[], value: string) {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export function countFramesBy(
  frames: Frame[],
  key: "category" | "material"
) {
  const counts: Record<string, number> = {};

  frames.forEach((frame) => {
    counts[frame[key]] = (counts[frame[key]] ?? 0) + 1;
  });

  return counts;
}

export function countFrameShapes(frames: Frame[]) {
  const counts: Record<string, number> = {};

  frames.forEach((frame) =>
    frame.faceShapes.forEach((shape) => {
      counts[shape] = (counts[shape] ?? 0) + 1;
    }),
  );

  return counts;
}
