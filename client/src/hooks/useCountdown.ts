import { useState, useEffect } from 'react';

interface CountdownResult {
  weeks: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

export function useCountdown(targetDate: string): CountdownResult {
  const [timeLeft, setTimeLeft] = useState<CountdownResult>({
    weeks: 0,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      // Parse various date formats that might be used in the events
      let target: Date;
      
      try {
        if (targetDate.includes('-') && targetDate.includes(',')) {
          // Handle formats like "October 3-4, 2025" or "August 8-9, 2025"
          const parts = targetDate.split('-');
          if (parts.length > 1) {
            // Use the first date for countdown
            const firstDatePart = parts[0].trim();
            // Extract month from the full string
            const monthMatch = targetDate.match(/^(\w+)\s+\d+/);
            if (monthMatch) {
              const month = monthMatch[1];
              const day = firstDatePart.replace(month, '').trim();
              target = new Date(`${month} ${day}, 2025`);
            } else {
              target = new Date(targetDate);
            }
          } else {
            target = new Date(targetDate);
          }
        } else {
          target = new Date(targetDate);
        }
      } catch (error) {
        // Fallback to direct parsing
        target = new Date(targetDate);
      }
      
      const now = new Date();
      const difference = target.getTime() - now.getTime();

      if (difference <= 0) {
        setTimeLeft({
          weeks: 0,
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isExpired: true
        });
        return;
      }

      const weeks = Math.floor(difference / (1000 * 60 * 60 * 24 * 7));
      const days = Math.floor((difference % (1000 * 60 * 60 * 24 * 7)) / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({
        weeks,
        days,
        hours,
        minutes,
        seconds,
        isExpired: false
      });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  return timeLeft;
}