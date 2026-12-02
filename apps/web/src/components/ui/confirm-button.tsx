'use client';

import { AlertDialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

type ConfirmButtonProps = {
  readonly children: ReactNode;
  readonly title: string;
  readonly description: string;
  readonly confirmLabel: string;
  readonly cancelLabel?: string;
  readonly disabled?: boolean;
  readonly className?: string;
  readonly onConfirm: () => void;
};

/** A button that asks first, for actions that are hard to undo (cancelling a plan). Built on Radix AlertDialog. */
export const ConfirmButton = ({
  children,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Keep it',
  disabled = false,
  className,
  onConfirm,
}: ConfirmButtonProps) => (
  <AlertDialog.Root>
    <AlertDialog.Trigger asChild>
      <Button variant="ghost" disabled={disabled} className={className}>
        {children}
      </Button>
    </AlertDialog.Trigger>
    <AlertDialog.Portal>
      <AlertDialog.Overlay className="fixed inset-0 z-50 bg-pitch-night/55" />
      <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(26rem,calc(100%-2rem))] -translate-1/2 rounded-xl bg-surface p-5 text-ink shadow-float">
        <AlertDialog.Title className="font-display text-heading font-bold">{title}</AlertDialog.Title>
        <AlertDialog.Description className="mt-2 text-small text-mute">{description}</AlertDialog.Description>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <AlertDialog.Cancel className={cn(buttonVariants({ variant: 'ghost' }))}>
            {cancelLabel}
          </AlertDialog.Cancel>
          <AlertDialog.Action
            className={cn(buttonVariants({ variant: 'primary' }), 'bg-danger hover:bg-danger/90')}
            onClick={onConfirm}
          >
            {confirmLabel}
          </AlertDialog.Action>
        </div>
      </AlertDialog.Content>
    </AlertDialog.Portal>
  </AlertDialog.Root>
);
