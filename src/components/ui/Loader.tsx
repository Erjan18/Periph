import { Loader2 } from 'lucide-react';

interface LoaderProps {
  className?: string;
  text?: string;
}

export default function Loader({ className = '', text }: LoaderProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      {text && <p className="text-gray-400 text-sm">{text}</p>}
    </div>
  );
}
