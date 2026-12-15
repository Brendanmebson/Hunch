'use client';

import { WhatsAppField } from '@/features/profile/whatsapp-field';
import { PushToggle } from '@/features/pwa/push-toggle';
import { useRemindersQuery, useSetRemindersMutation } from '@/lib/data/queries';

/** One switch for a nudge before picks lock, by notification, WhatsApp or email. */
export const ReminderControls = () => {
  const { data: on } = useRemindersQuery();
  const setReminders = useSetRemindersMutation();
  return (
    <div>
      <label className="flex min-h-11 items-center gap-3 text-body font-medium">
        <input
          type="checkbox"
          className="size-5 shrink-0 accent-pitch"
          checked={on ?? true}
          disabled={on === undefined || setReminders.isPending}
          onChange={(event) => setReminders.mutate(event.target.checked)}
        />
        Remind me before picks lock
      </label>
      <p className="text-caption text-mute">By email, or on WhatsApp if you add a number.</p>
      {on === false ? null : <PushToggle />}
      {on === false ? null : <WhatsAppField />}
      {setReminders.isError ? (
        <p role="alert" className="mt-2 text-small text-danger">
          Couldn’t save that. Try again.
        </p>
      ) : null}
    </div>
  );
};
