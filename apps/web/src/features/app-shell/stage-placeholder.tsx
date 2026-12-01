/** Stands in for a screen that a later build stage fills in. */
export const StagePlaceholder = ({ title, stage }: { readonly title: string; readonly stage: number }) => (
  <section className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6">
    <h1 className="font-hero text-page leading-none font-extrabold tracking-[-0.015em] italic">{title}</h1>
    <p className="mt-3 max-w-[48ch] text-body text-mute">This screen is built in stage {stage}.</p>
  </section>
);
