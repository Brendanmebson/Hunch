import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export const metadata = { title: 'Page not found' };

const NotFound = () => (
  <main className="mx-auto flex min-h-dvh max-w-[28rem] flex-col items-center justify-center gap-4 px-6 text-center">
    <p className="font-hero text-[3.5rem] leading-none font-extrabold text-ink italic">Offside</p>
    <p className="text-body text-mute">
      That page isn’t on the pitch. It may have moved, or the link is wrong.
    </p>
    <div className="flex gap-3">
      <Link href="/today" className={cn(buttonVariants({ variant: 'primary' }))}>
        Go to Today
      </Link>
      <Link href="/" className={cn(buttonVariants({ variant: 'ghost' }))}>
        Home
      </Link>
    </div>
  </main>
);

export default NotFound;
