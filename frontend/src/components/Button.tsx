import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
};

const baseButtonClass =
  'bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg disabled:opacity-60 disabled:cursor-not-allowed';

export function Button({ children, className, ...props }: ButtonProps) {
  return (
    <button className={`${baseButtonClass} ${className ?? ''}`.trim()} {...props}>
      {children}
    </button>
  );
}
