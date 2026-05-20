import React from 'react';
import { cn } from '../utils';

export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "bg-[#F9E5A7] p-6 rounded-[40px] border-2 border-island-stroke shadow-hard-lg flex flex-col",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Button({ className, variant = 'primary', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' }) {
  return (
    <button
      className={cn(
        "transition-all font-black inline-flex items-center justify-center gap-2",
        variant === 'primary' && "bg-island-yellow hover:bg-[#ffefc2] py-4 px-6 rounded-[24px] border-2 border-island-stroke shadow-hard-bottom active:translate-y-1 active:shadow-none text-island-dark text-lg",
        variant === 'secondary' && "bg-white hover:bg-[#87CD9B] py-2 px-4 rounded-full border-2 border-island-stroke text-xs text-island-dark transition-colors shadow-none",
        className
      )}
      {...props}
    />
  );
}
