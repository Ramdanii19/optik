
export interface GeneratedFrameAsset {
  name: string;
  src: string;
  width: number;
  height: number;
  widthMm: number;
  bridgeY: number;
  hingeY: number;
  temple: string;
  templeMm: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error("Foto frame tidak dapat dibaca."));

    image.src = src;
  });
}

export async function generateFrameAsset(
  file: File
): Promise<GeneratedFrameAsset> {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Gunakan foto JPG, PNG, atau WEBP.");
  }

  if (file.size === 0) {
    throw new Error("File foto kosong.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran foto maksimal 5 MB.");
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const image = await loadImage(objectUrl);

    const ratio = Math.min(
      1,
      1000 / Math.max(image.width, image.height)
    );

    const canvas = document.createElement("canvas");

    canvas.width = Math.max(
      1,
      Math.round(image.width * ratio)
    );

    canvas.height = Math.max(
      1,
      Math.round(image.height * ratio)
    );

    const ctx = canvas.getContext("2d", {
      willReadFrequently: true,
    });

    if (!ctx) {
      throw new Error("Canvas tidak tersedia.");
    }

    ctx.drawImage(
      image,
      0,
      0,
      canvas.width,
      canvas.height
    );

    const w = canvas.width;
    const h = canvas.height;

    const imageData = ctx.getImageData(0, 0, w, h);
    const pixels = imageData.data;

    // Mengambil warna latar dari tepi foto.
    const edge: number[][] = [[], [], [], []];

    function collectPixel(x: number, y: number) {
      const index = (y * w + x) * 4;

      for (let i = 0; i < 4; i++) {
        edge[i].push(pixels[index + i]);
      }
    }

    for (let x = 0; x < w; x++) {
      collectPixel(x, 0);
      collectPixel(x, h - 1);
    }

    for (let y = 0; y < h; y++) {
      collectPixel(0, y);
      collectPixel(w - 1, y);
    }

    const background = edge.map((values) => {
      values.sort((a, b) => a - b);

      return values[Math.floor(values.length / 2)];
    });

    const rows = new Array<number>(h).fill(0);
    const cols = new Array<number>(w).fill(0);

    // Menghapus warna latar belakang.
    for (let i = 0; i < pixels.length; i += 4) {
      if (background[3] > 20) {
        const difference = Math.max(
          Math.abs(pixels[i] - background[0]),
          Math.abs(pixels[i + 1] - background[1]),
          Math.abs(pixels[i + 2] - background[2])
        );

        pixels[i + 3] = Math.min(
          pixels[i + 3],
          Math.max(
            0,
            Math.min(255, (difference - 22) * 5)
          )
        );
      }

      if (pixels[i + 3] > 150) {
        const position = i / 4;
        const x = position % w;
        const y = Math.floor(position / w);

        rows[y]++;
        cols[x]++;
      }
    }

    // Menentukan batas objek kacamata.
    let x0 = w;
    let x1 = -1;
    let y0 = h;
    let y1 = -1;

    for (let y = 0; y < h; y++) {
      if (rows[y] > 2) {
        y0 = Math.min(y0, y);
        y1 = y;
      }
    }

    for (let x = 0; x < w; x++) {
      if (cols[x] > 2) {
        x0 = Math.min(x0, x);
        x1 = x;
      }
    }

    const cropWidth = x1 - x0 + 1;
    const cropHeight = y1 - y0 + 1;

    if (
      cropWidth < 80 ||
      cropHeight < 20 ||
      cropWidth / cropHeight < 1.7 ||
      cropWidth / cropHeight > 5
    ) {
      throw new Error(
        "Frame tidak terbaca. Gunakan foto kacamata tampak depan dengan latar polos."
      );
    }

    ctx.putImageData(imageData, 0, 0);

    // Cropping otomatis.
    const output = document.createElement("canvas");

    output.width = cropWidth;
    output.height = cropHeight;

    const outputCtx = output.getContext("2d");

    if (!outputCtx) {
      throw new Error("Gagal membuat asset frame.");
    }

    outputCtx.drawImage(
      canvas,
      x0,
      y0,
      cropWidth,
      cropHeight,
      0,
      0,
      cropWidth,
      cropHeight
    );

    // Menghasilkan asset PNG transparan.
    return {
      name: file.name
        .replace(/\.\w+$/, "")
        .slice(0, 30),
      src: output.toDataURL("image/png"),
      width: cropWidth,
      height: cropHeight,
      widthMm: 138,
      bridgeY: 0.28,
      hingeY: 0.2,
      temple: "#3a3a3a",
      templeMm: 3,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
