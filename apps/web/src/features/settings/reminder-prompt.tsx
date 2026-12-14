'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { useTourStore } from '@/features/tour/tour-store';
import { ReminderControls } from './reminder-controls';
import { countVisit, isPromptDue, markPrompted } from './visit-count';

/** Long enough for the screen to settle before anything covers it. */
const PROMPT_DELAY_MS = 1500;

/** On the third visit, asks once whether to send a nudge before picks lock. */
export const ReminderPrompt = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const isOnSettings = pathname === '/settings';

  useEffect(() => {
    let timer: number | undefined;
    try {
      const visits = countVisit(window.localStorage, window.sessionStorage);
      if (isOnSettings || !isPromptDue(visits, window.localStorage)) return;
      timer = window.setTimeout(() => {
        // One thing at a time: it asks on a later page instead.
        if (useTourStore.getState().isOpen) return;
        markPrompted(window.localStorage);
        setIsOpen(true);
      }, PROMPT_DELAY_MS);
    } catch {
      // Storage can be blocked. Then there is no way to ask only once, so don't ask.
    }
    return () => window.clearTimeout(timer);
  }, [isOnSettings]);

  return (
    <Modal
      open={isOpen}
      onOpenChange={setIsOpen}
      title="Don’t miss a lock"
      description="A nudge only when you haven’t called a match."
    >
      <ReminderControls />
      <Button size="lg" className="mt-4 w-full" onClick={() => setIsOpen(false)}>
        Done
      </Button>
      <p className="mt-2 text-center text-caption text-mute">You can change this any time in Settings.</p>
    </Modal>
  );
};
