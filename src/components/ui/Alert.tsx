import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

interface AlertProps {
  type?: 'error' | 'success' | 'info';
  message: string;
  onClose?: () => void;
}

const icons = { error: AlertCircle, success: CheckCircle, info: Info };
const styles = {
  error: 'bg-red-900/30 border-red-700/50 text-red-300',
  success: 'bg-green-900/30 border-green-700/50 text-green-300',
  info: 'bg-accent-900/30 border-accent-700/50 text-accent-300',
};

export default function Alert({ type = 'info', message, onClose }: AlertProps) {
  const Icon = icons[type];
  return (
    <div className={`flex items-start gap-3 p-4 rounded-lg border ${styles[type]} animate-fade-in`}>
      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
      <p className="text-sm flex-1">{message}</p>
      {onClose && (
        <button onClick={onClose} className="p-0.5 hover:opacity-70 transition-opacity">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
