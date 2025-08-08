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
        let dateToProcess = targetDate;
        
        // If the date doesn't contain a year (4 consecutive digits), add current year
        if (!/\b(20\d{2}|19\d{2})\b/.test(dateToProcess)) {
          const currentYear = new Date().getFullYear();
          
          // Handle different formats
          const monthDayPattern = /^(\w+)\s+(\d{1,2})$/; // "November 22"
          const dayMonthPattern = /^(\d{1,2})\s+(\w+)$/; // "22 November"
          
          if (monthDayPattern.test(dateToProcess.trim())) {
            dateToProcess = `${dateToProcess.trim()}, ${currentYear}`;
          } else if (dayMonthPattern.test(dateToProcess.trim())) {
            dateToProcess = `${dateToProcess.trim()} ${currentYear}`;
          } else {
            // For other formats, try to append current year
            dateToProcess = `${dateToProcess.trim()}, ${currentYear}`;
          }
        }
        
        if (dateToProcess.includes('-') && dateToProcess.includes(',')) {
          // Handle formats like "October 3-4, 2025" or "August 8-9, 2025"
          const parts = dateToProcess.split('-');
          if (parts.length > 1) {
            // Use the first date for countdown
            const firstDatePart = parts[0].trim();
            // Extract month from the full string
            const monthMatch = dateToProcess.match(/^(\w+)\s+\d+/);
            if (monthMatch) {
              const month = monthMatch[1];
              const day = firstDatePart.replace(month, '').trim();
              const yearMatch = dateToProcess.match(/(\d{4})/);
              const year = yearMatch ? yearMatch[1] : new Date().getFullYear();
              target = new Date(`${month} ${day}, ${year}`);
            } else {
              target = new Date(dateToProcess);
            }
          } else {
            target = new Date(dateToProcess);
          }
        } else {
          target = new Date(dateToProcess);
        }
        
        // console.log('Processing date:', targetDate, '-> parsed as:', target);
      } catch (error) {
        // Fallback to direct parsing
        console.error('Date parsing error:', error);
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