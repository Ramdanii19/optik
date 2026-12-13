"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { QrCode } from "lucide-react";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

interface QrisQrCodeProps {
  qrString: string;
  amount: number;
  size?: number;
}

export default function QrisQrCode({
  qrString,
  amount,
  size = 192,
}: QrisQrCodeProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrString, {
      width: size,
      margin: 2,
      color: {
        dark: "#0F4C4A",
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl(null);
      });
    return () => {
      active = false;
    };
  }, [qrString, size]);

  return (
    <div className="rounded-2xl border border-border-light bg-white p-4 text-center">
      <div className="mx-auto flex size-44 items-center justify-center overflow-hidden rounded-xl border border-border-light bg-white p-2">
        {dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt={`QRIS ${qrString}`}
            className="size-full object-contain"
            src={dataUrl}
          />
        ) : (
          <QrCode aria-hidden="true" className="size-14 text-main" />
        )}
      </div>

      <p className="mt-3 text-xs font-medium text-muted-foreground">
        Nominal Pembayaran
      </p>
      <p className="mt-0.5 font-serif text-xl font-bold text-main">
        {rupiah.format(amount)}
      </p>

      <p className="mt-2 break-all rounded-lg bg-page px-2.5 py-1.5 font-mono text-[11px] text-ink">
        {qrString}
      </p>
    </div>
  );
}
