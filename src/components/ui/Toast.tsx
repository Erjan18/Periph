import { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  onClose: () => void;
  duration?: number;
}

const icons = { success: CheckCircle, error: AlertCircle, info: Info };
const styles = {
  success: 'border-green-700/50 bg-dark-800',
  error: 'border-red-700/50 bg-dark-800',
  info: 'border-primary-700/50 bg-dark-800',
};
const iconStyles = {
  success: 'text-green-400',
  error: 'text-red-400',
  info: 'text-primary-400',
};

export default function Toast({ message, type = 'success', onClose, duration = 3000 }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [onClose, duration]);

  const Icon = icons[type];

  return (
    <div className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 p-4 rounded-xl border shadow-2xl animate-slide-up ${styles[type]} max-w-sm`}>
      <Icon className={`w-5 h-5 flex-shrink-0 ${iconStyles[type]}`} />
      <p className="text-sm text-gray-200 flex-1">{message}</p>
      <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
