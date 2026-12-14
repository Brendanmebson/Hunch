/** Shown while an app page is on its way, inside the header and tab bar that stay put. */
const AppLoading = () => (
  <div className="mx-auto max-w-[1320px] px-4 pt-8 pb-24 sm:px-6" aria-busy="true">
    <span className="sr-only" role="status">
      Loading
    </span>
    <div className="mb-6 h-10 w-56 animate-pulse rounded-md bg-surface" />
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-3.5">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="h-52 animate-pulse rounded-xl bg-surface" />
      ))}
    </div>
  </div>
);

export default AppLoading;
