import type { InputHTMLAttributes } from 'react';

type InputProps = InputHTMLAttributes<HTMLInputElement>;

const baseInputClass =
  'border p-2 w-full bg-white dark:bg-gray-700 text-black dark:text-white border-gray-300 dark:border-gray-600 placeholder-gray-500 dark:placeholder-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500';

export function Input({ className, ...props }: InputProps) {
  return <input className={`${baseInputClass} ${className ?? ''}`.trim()} {...props} />;
}
