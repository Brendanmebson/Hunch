import { GoalKeeper } from './figures';

/** A goalkeeper in gloves facing the kicker. `isDiving` makes him jump and open his arms. */
export const Keeper = ({
  className = 'w-full',
  isDiving = false,
}: {
  readonly className?: string;
  readonly isDiving?: boolean;
}) => <GoalKeeper className={className} isDiving={isDiving} />;
