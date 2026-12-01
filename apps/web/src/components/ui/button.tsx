import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

/** shadcn/ui button, restyled for Hunch: pitch-green primary, near-black contrast pill, quiet ghost. */
export const buttonVariants = cva(
  'inline-flex min-h-11 shrink-0 items-center justify-center gap-2 font-semibold whitespace-nowrap transition-[background-color,color,transform,box-shadow] duration-150 ease-out select-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-pick text-pick-ink hover:bg-pick/90',
        contrast: 'bg-contrast text-contrast-ink hover:bg-contrast/85',
        ghost: 'border border-line bg-transparent text-ink hover:bg-soft',
        link: 'min-h-0 text-ink underline-offset-4 hover:underline',
      },
      size: {
        sm: 'rounded-md px-3 text-small',
        md: 'rounded-lg px-4 text-small',
        lg: 'rounded-xl px-6 text-body',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

type ButtonProps = ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export const Button = ({ className, variant, size, asChild = false, ...props }: ButtonProps) => {
  const Component = asChild ? Slot : 'button';
  return <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />;
};
