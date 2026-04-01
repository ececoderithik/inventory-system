type LoaderProps = {
  text?: string;
};

export function Loader({ text = 'Loading...' }: LoaderProps) {
  return <p className="text-sm text-slate-600 dark:text-slate-300">{text}</p>;
}
