import SectionHeading from "@/components/custom-ui/SectionHeading";
import LensCard from "@/features/lens/components/LensCard";
import { lensTypes, type LensType } from "@/features/lens/data/lenses";

interface LensTypesSectionProps {
  onChoose: (lens: LensType) => void;
}

export default function LensTypesSection({ onChoose }: LensTypesSectionProps) {
  return (
    <section className="mt-14 w-full scroll-mt-28 sm:mt-16" id="jenis-lensa">
      <SectionHeading
        id="jenis-lensa-heading"
        title="Jenis Lensa"
        className="mb-6 items-start text-left md:flex-col md:items-start"
      />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {lensTypes.map((lens) => (
          <LensCard key={lens.id} lens={lens} onChoose={onChoose} />
        ))}
      </div>
      <p className="mt-4 text-xs text-[#6b7473]">
        Jenis lensa dipilih pada form pemesanan.
      </p>
    </section>
  );
}
