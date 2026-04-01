import React from 'react';
import { cn } from '@/src/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'sketchy' | 'flat';
  rotation?: number;
  children?: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

export const Card = ({ className, variant = 'default', rotation = 0, children, ...props }: CardProps) => {
  return (
    <div
      className={cn(
        variant === 'sketchy' ? 'sketch-card' : 'bg-surface-container-lowest rounded-3xl p-6',
        className
      )}
      style={{ transform: rotation ? `rotate(${rotation}deg)` : undefined }}
      {...props}
    >
      {children}
    </div>
  );
};

export const Button = ({ className, variant = 'primary', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' }) => {
  const variants = {
    primary: 'bg-gradient-to-br from-primary to-primary-container text-white shadow-md active:scale-95 hand-drawn-border',
    secondary: 'bg-secondary-container text-on-secondary-container border-2 border-secondary/20 active:scale-95 hand-drawn-border',
    ghost: 'hover:bg-surface-container transition-colors active:scale-95',
  };

  return (
    <button
      className={cn(
        'px-6 py-3 rounded-2xl font-bold transition-all flex items-center justify-center gap-2',
        variants[variant],
        className
      )}
      {...props}
    />
  );
};
