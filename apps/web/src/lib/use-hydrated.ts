import { useSyncExternalStore } from 'react';

const subscribe = () => () => undefined;

/** False on the server and while React takes over its HTML, true from then on. */
export const useHydrated = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
