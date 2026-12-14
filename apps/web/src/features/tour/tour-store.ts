import { create } from 'zustand';

type TourState = {
  readonly isOpen: boolean;
  readonly index: number;
  readonly start: () => void;
  readonly goTo: (index: number) => void;
  readonly close: () => void;
};

/** Where the tour is up to. Kept in memory: whether it's been seen lives with the account. */
export const useTourStore = create<TourState>()((set) => ({
  isOpen: false,
  index: 0,
  start: () => set({ isOpen: true, index: 0 }),
  goTo: (index) => set({ index }),
  close: () => set({ isOpen: false }),
}));
