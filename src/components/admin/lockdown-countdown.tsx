'use client';

import { useState, useEffect } from 'react';

export function LockdownCountdown({ expiryTimestamp }: { expiryTimestamp: number }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const difference = expiryTimestamp - now;

      if (difference <= 0) {
        setTimeLeft('Lockdown has expired.');
        return;
      }

      const hours = Math.floor((difference / (1000 * 60 * 60)));
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeLeft(
        `Time Remaining: ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      );
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [expiryTimestamp]);

  return (
    <div className="mt-2 font-mono text-sm text-muted-foreground">
      {timeLeft}
    </div>
  );
}
