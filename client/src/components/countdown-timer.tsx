import { useCountdown } from '@/hooks/useCountdown';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  targetDate: string;
  className?: string;
}

export function CountdownTimer({ targetDate, className = '' }: CountdownTimerProps) {
  const { weeks, days, hours, isExpired } = useCountdown(targetDate);

  if (isExpired) {
    return (
      <div className={`flex items-center gap-2 text-red-600 ${className}`}>
        <Clock className="w-4 h-4" />
        <span className="text-sm font-medium">Event has passed</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 text-blue-600 ${className}`}>
      <Clock className="w-4 h-4" />
      <div className="flex items-center gap-1 text-sm font-medium">
        {weeks > 0 && (
          <span className="bg-blue-100 px-2 py-1 rounded text-blue-800">
            {weeks}w
          </span>
        )}
        {(weeks > 0 || days > 0) && (
          <span className="bg-blue-100 px-2 py-1 rounded text-blue-800">
            {days}d
          </span>
        )}
        <span className="bg-blue-100 px-2 py-1 rounded text-blue-800">
          {hours}h
        </span>
      </div>
    </div>
  );
}