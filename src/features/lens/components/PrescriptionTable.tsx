import { Info } from "lucide-react";

export type Eye = "od" | "os";
export type PrescriptionField = "sph" | "cyl" | "axis" | "add";
export type EyePrescription = Record<PrescriptionField, string>;
export type PrescriptionValues = Record<Eye, EyePrescription>;

export const prescriptionFields: PrescriptionField[] = [
  "sph",
  "cyl",
  "axis",
  "add",
];

export const emptyPrescription: EyePrescription = {
  sph: "",
  cyl: "",
  axis: "",
  add: "",
};

interface PrescriptionTableProps {
  prescription: PrescriptionValues;
  onPrescriptionChange: (
    eye: Eye,
    field: PrescriptionField,
    value: string,
  ) => void;
  onPowerChange: (
    eye: Eye,
    field: PrescriptionField,
    amount: number,
  ) => void;
  eyeCellClassName?: string;
  showAxisNotice?: boolean;
  showAxisNoticeIcon?: boolean;
}

export default function PrescriptionTable({
  prescription,
  onPrescriptionChange,
  onPowerChange,
  eyeCellClassName = "p-3",
  showAxisNotice = true,
  showAxisNoticeIcon = false,
}: PrescriptionTableProps) {
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500">
            <tr>
              <th className="p-3 text-left">MATA</th>
              {prescriptionFields.map((field) => (
                <th key={field} className="p-3 uppercase">
                  {field}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(["od", "os"] as Eye[]).map((eye) => (
              <tr key={eye} className="border-b border-gray-100">
                <td className={`${eyeCellClassName} font-semibold`}>
                  <span className="mr-2 rounded-full bg-emerald-100 px-2 py-1 text-xs text-[#0F4C4A]">
                    {eye === "od" ? "R" : "L"}
                  </span>
                  {eye === "od" ? "OD (Kanan)" : "OS (Kiri)"}
                </td>
                {prescriptionFields.map((field) => (
                  <td key={field} className="p-2">
                    <div className="flex items-center justify-center rounded-lg border border-gray-200">
                      {field !== "axis" && (
                        <button
                          type="button"
                          aria-label={`Kurangi ${eye} ${field}`}
                          onClick={() => onPowerChange(eye, field, -0.25)}
                          className="px-2 py-2 hover:bg-gray-100"
                        >
                          −
                        </button>
                      )}
                      <input
                        aria-label={`${eye} ${field}`}
                        type={field === "axis" ? "number" : "text"}
                        inputMode={field === "axis" ? "numeric" : "decimal"}
                        min={field === "axis" ? 1 : undefined}
                        max={field === "axis" ? 180 : undefined}
                        value={prescription[eye][field]}
                        placeholder={field === "axis" ? "°" : "0.00"}
                        onChange={(event) =>
                          onPrescriptionChange(eye, field, event.target.value)
                        }
                        className="w-14 bg-transparent py-2 text-center font-semibold outline-none"
                      />
                      {field !== "axis" && (
                        <button
                          type="button"
                          aria-label={`Tambah ${eye} ${field}`}
                          onClick={() => onPowerChange(eye, field, 0.25)}
                          className="px-2 py-2 hover:bg-gray-100"
                        >
                          +
                        </button>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {showAxisNotice && (
        <div
          className={`mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 ${
            showAxisNoticeIcon ? "flex items-start gap-2" : ""
          }`}
        >
          {showAxisNoticeIcon && <Info size={16} className="shrink-0" />}
          <span>
            AXIS wajib diisi jika nilai CYL tidak nol (rentang 1°–180°).
          </span>
        </div>
      )}
    </>
  );
}
