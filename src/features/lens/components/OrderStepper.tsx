import { Check } from "lucide-react";

export interface OrderStep {
  title: string;
  subtitle: string;
}

interface OrderStepperProps {
  steps: readonly OrderStep[];
  currentStep: number;
  finished: boolean;
  variant: "lens-only" | "frame-lens";
  onStepSelect: (step: number) => void;
}

export default function OrderStepper({
  steps,
  currentStep,
  finished,
  variant,
  onStepSelect,
}: OrderStepperProps) {
  const isFrameLens = variant === "frame-lens";

  return (
    <div className="my-8 grid gap-2 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm md:grid-cols-3">
      {steps.map((item, index) => {
        const stepNumber = index + 1;
        const isCurrent = currentStep === stepNumber;
        const isComplete = currentStep > stepNumber;

        return (
          <button
            key={item.title}
            type="button"
            disabled={stepNumber > currentStep || finished}
            onClick={() => onStepSelect(stepNumber)}
            className={`flex items-center rounded-xl border p-4 text-left ${
              isFrameLens ? "gap-4 transition" : "gap-3"
            } ${
              isCurrent
                ? "border-[#0F4C4A]/30 bg-[#0F4C4A]/5"
                : "border-transparent"
            }`}
          >
            <span
              className={`flex shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                isFrameLens
                  ? `h-10 w-10 ${
                      isComplete
                        ? "bg-emerald-100 text-emerald-700"
                        : isCurrent
                          ? "bg-[#0F4C4A] text-white"
                          : "bg-gray-100 text-gray-400"
                    }`
                  : `h-9 w-9 ${
                      currentStep >= stepNumber
                        ? "bg-[#0F4C4A] text-white"
                        : "bg-gray-100 text-gray-400"
                    }`
              }`}
            >
              {isComplete && isFrameLens ? (
                <Check size={18} />
              ) : isComplete ? (
                "✓"
              ) : (
                stepNumber
              )}
            </span>
            <div>
              <p className="text-sm font-bold">{item.title}</p>
              <p className="mt-1 text-xs text-gray-500">{item.subtitle}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
