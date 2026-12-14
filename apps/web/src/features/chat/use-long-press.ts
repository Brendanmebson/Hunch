import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react';

const HOLD_MS = 450;
/** A finger that travels further than this is scrolling, not holding. */
const MOVE_TOLERANCE_PX = 10;

/**
 * Touch-only press and hold. iOS Safari never fires `contextmenu` for one, so it is timed here.
 * The tap that would follow a hold is swallowed, so holding a quote doesn't also jump to it.
 */
export const useLongPress = (onLongPress: () => void) => {
  const timer = useRef<number | undefined>(undefined);
  const start = useRef({ x: 0, y: 0 });
  const hasFired = useRef(false);

  const cancel = () => window.clearTimeout(timer.current);
  useEffect(() => cancel, []);

  return {
    onPointerDown: (event: PointerEvent) => {
      hasFired.current = false;
      cancel();
      if (event.pointerType !== 'touch') return;
      start.current = { x: event.clientX, y: event.clientY };
      timer.current = window.setTimeout(() => {
        hasFired.current = true;
        onLongPress();
      }, HOLD_MS);
    },
    onPointerMove: (event: PointerEvent) => {
      const moved = Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y);
      if (moved > MOVE_TOLERANCE_PX) cancel();
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onClickCapture: (event: MouseEvent) => {
      if (!hasFired.current) return;
      hasFired.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };
};
