import { ChevronDown } from 'lucide-react';

/** Short numbered instructions above a game, tucked away so the pitch comes first. */
export const HowToPlay = ({ steps }: { readonly steps: readonly string[] }) => (
  <details className="group mb-4 rounded-xl border border-line bg-surface px-4 py-3">
    <summary className="flex cursor-pointer list-none items-center justify-between font-display text-title font-bold [&::-webkit-details-marker]:hidden">
      How to play
      <ChevronDown aria-hidden="true" className="size-5 transition-transform group-open:rotate-180" />
    </summary>
    <ol className="mt-2 list-decimal space-y-1 pl-5 text-small text-mute">
      {steps.map((step) => (
        <li key={step}>{step}</li>
      ))}
    </ol>
  </details>
);
