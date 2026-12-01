import { cn } from '@/lib/cn';
import { Reveal } from './reveal';

type SectionHeadingProps = {
  readonly id: string;
  readonly title: string;
  readonly body?: string;
  readonly align?: 'center' | 'start';
  readonly className?: string;
};

/** The landing's section title: heavy italic Barlow with an optional line of copy under it. */
export const SectionHeading = ({ id, title, body, align = 'center', className }: SectionHeadingProps) => (
  <Reveal className={cn(align === 'center' && 'mx-auto text-center', 'max-w-[40rem]', className)}>
    <h2 id={id} className="font-hero text-section leading-[1.05] font-extrabold tracking-[-0.015em] italic">
      {title}
    </h2>
    {body === undefined ? null : (
      <p
        className={cn(
          'mt-3 max-w-[34rem] text-body leading-snug opacity-75',
          align === 'center' && 'mx-auto',
        )}
      >
        {body}
      </p>
    )}
  </Reveal>
);
