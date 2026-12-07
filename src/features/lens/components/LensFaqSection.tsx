import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import SectionHeading from "@/components/custom-ui/SectionHeading";
import { faqs } from "@/features/lens/data/lenses";

export default function LensFaqSection() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section className="mt-16 grid w-full gap-8 border-t border-[#E4DFD5] pt-12 lg:mt-20 lg:grid-cols-2 lg:gap-12">
      <div className="min-w-0">
        <SectionHeading
          id="lens-faq-heading"
          title="Ada pertanyaan? Kami siap membantu."
          description="Punya pertanyaan seputar pemesanan lensa saja, paket frame dan lensa, resep kacamata, atau pemasangan ke frame lama Anda? Temukan jawabannya di sini."
          className="mb-0 items-start text-left md:flex-col md:items-start"
        />
      </div>
      <div className="min-w-0">
        {faqs.map((faq, index) => {
          const open = openFaq === index;

          return (
            <div
              key={faq.question}
              className="border-b border-[#E4DFD5] py-5"
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenFaq(open ? null : index)}
                className="group flex w-full cursor-pointer items-center justify-between text-left"
              >
                <span className="pr-4 text-base font-semibold text-[#1C2524] transition-colors group-hover:text-[#0F4C4A]">
                  {faq.question}
                </span>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#ecf4f2] text-[#1C2524] transition-colors group-hover:bg-[#0F4C4A] group-hover:text-white">
                  {open ? <Minus size={14} /> : <Plus size={14} />}
                </span>
              </button>
              {open && (
                <p className="mt-3 text-sm leading-relaxed text-[#4b5756]">
                  {faq.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
