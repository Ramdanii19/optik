const steps = [
  {
    title: "Ambil atau unggah foto",
    description: "Satu foto wajah dari depan sudah cukup.",
  },
  {
    title: "Proporsi wajah dibaca",
    description: "Lebar dahi, tulang pipi, rahang, dan panjang wajah dibandingkan.",
  },
  {
    title: "Lihat frame yang cocok",
    description: "Bentuk wajahmu dicocokkan dengan frame di katalog Optik ABC.",
  },
];

const photoTips = [
  "Hadap lurus ke kamera, jangan menoleh",
  "Rambut tidak menutupi dahi dan rahang",
  "Lepas kacamata, cari cahaya yang merata",
];

export function FaceMatchHeading() {
  return (
    <div className="max-w-[30rem]">
      <p className="text-[13px] leading-5 text-subtle">Face Match</p>
      <h1
        className="mt-3 font-display text-[36px] font-normal leading-[1.08] tracking-[-0.02em] text-ink sm:text-[48px]"
        id="face-match-title"
      >
        Cari tahu bentuk wajahmu, lalu frame yang pas
      </h1>
    </div>
  );
}

export default function FaceMatchPhotoGuide() {
  return (
    <div className="max-w-[30rem]">
      <ol className="grid gap-5">
        {steps.map((step, index) => (
          <li className="grid grid-cols-[28px_1fr] gap-x-3" key={step.title}>
            <span className="text-[15px] leading-6 tabular-nums text-subtle">
              {index + 1}
            </span>
            <div>
              <p className="text-[15px] font-medium leading-6 text-ink">{step.title}</p>
              <p className="mt-0.5 text-sm leading-[22px] text-ink-secondary">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-10 border-t border-border-light pt-6">
        <p className="text-sm font-medium text-ink">Supaya hasilnya akurat</p>
        <ul className="mt-3 grid gap-2 text-sm leading-[22px] text-ink-secondary">
          {photoTips.map((tip) => (
            <li className="flex gap-3" key={tip}>
              <span aria-hidden="true" className="text-subtle">–</span>
              {tip}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[13px] leading-5 text-subtle">
          Foto diproses sementara di memori dan tidak disimpan di server.
        </p>
      </div>
    </div>
  );
}
