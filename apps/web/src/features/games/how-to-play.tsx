import { ChevronDown } from 'lucide-react';

const Steps = ({ steps }: { readonly steps: readonly string[] }) => (
  <ol className="mt-2 list-decimal space-y-1 pl-5 text-small text-mute">
    {steps.map((step) => (
      <li key={step}>{step}</li>
    ))}
  </ol>
);

/** Short numbered instructions: tucked away on a phone so the pitch comes first, open beside it on a laptop. */
export const HowToPlay = ({ steps }: { readonly steps: readonly string[] }) => (
  <>
    <details className="group mb-4 rounded-xl border border-line bg-surface px-4 py-3 lg:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between font-display text-title font-bold [&::-webkit-details-marker]:hidden">
        How to play
        <ChevronDown aria-hidden="true" className="size-5 transition-transform group-open:rotate-180" />
      </summary>
      <Steps steps={steps} />
    </details>
    <div className="hidden rounded-xl border border-line bg-surface p-4 lg:block">
      <h2 className="font-display text-title font-bold">How to play</h2>
      <Steps steps={steps} />
    </div>
  </>
);
