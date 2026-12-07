interface PupilDistanceFieldsProps {
  totalPdMode: boolean;
  pdRight: string;
  pdLeft: string;
  pdTotal: string;
  totalPd: number;
  inputClass: string;
  onTotalPdModeChange: (enabled: boolean) => void;
  onPdRightChange: (value: string) => void;
  onPdLeftChange: (value: string) => void;
  onPdTotalChange: (value: string) => void;
  descriptionClassName?: string;
}

export default function PupilDistanceFields({
  totalPdMode,
  pdRight,
  pdLeft,
  pdTotal,
  totalPd,
  inputClass,
  onTotalPdModeChange,
  onPdRightChange,
  onPdLeftChange,
  onPdTotalChange,
  descriptionClassName = "mb-5 mt-1 text-xs text-gray-500",
}: PupilDistanceFieldsProps) {
  return (
    <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-5">
      <h3 className="font-bold">Jarak Titik Pupil (PD)</h3>
      <p className={descriptionClassName}>
        Masukkan jarak pupil sesuai hasil pemeriksaan.
      </p>
      {totalPdMode ? (
        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Total PD (mm)</span>
          <input
            type="number"
            step="0.5"
            min="0"
            value={pdTotal}
            onChange={(event) => onPdTotalChange(event.target.value)}
            placeholder="Contoh: 62"
            className={inputClass}
          />
        </label>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="mb-2 block text-sm font-semibold">
              PD Mata Kanan (mm)
            </span>
            <input
              type="number"
              step="0.5"
              min="0"
              value={pdRight}
              onChange={(event) => onPdRightChange(event.target.value)}
              placeholder="Contoh: 31"
              className={inputClass}
            />
          </label>
          <label>
            <span className="mb-2 block text-sm font-semibold">
              PD Mata Kiri (mm)
            </span>
            <input
              type="number"
              step="0.5"
              min="0"
              value={pdLeft}
              onChange={(event) => onPdLeftChange(event.target.value)}
              placeholder="Contoh: 31"
              className={inputClass}
            />
          </label>
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <strong className="text-[#0F4C4A]">
          Total PD: {totalPd.toFixed(1)} mm
        </strong>
        <label className="flex cursor-pointer items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={totalPdMode}
            onChange={(event) => onTotalPdModeChange(event.target.checked)}
            className="accent-[#0F4C4A]"
          />
          Saya hanya tahu total PD
        </label>
      </div>
    </div>
  );
}
