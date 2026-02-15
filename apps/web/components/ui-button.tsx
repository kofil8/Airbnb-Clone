import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '../lib/utils';

export function Button({ className, asChild, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={cn('rounded-lg bg-black px-4 py-2 text-white', className)} {...props} />;
}
