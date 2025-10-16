
'use client';
import { useEffect, useState } from 'react';

export function Footer() {
  const [showFooter, setShowFooter] = useState(true);
  const [footerText, setFooterText] = useState<React.ReactNode>('');

  const updateFooterState = () => {
    const isLockdown = localStorage.getItem('systemLockdownActive') === 'true';
    const showCredit = localStorage.getItem('showDevCredit');
    const shouldShowCredit = showCredit === null ? true : showCredit === 'true';

    if (isLockdown) {
      setShowFooter(true);
      setFooterText('© 2025 EventPass System — System Protected');
    } else if (shouldShowCredit) {
      setShowFooter(true);
      setFooterText(
        <>
          © 2025 EventPass System — Developed by{' '}
          <a
            href="https://instagram.com/jay_kamble_009"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-slate-600 dark:text-slate-300 animate-footer-glow"
          >
            Jay Kamble
          </a>
          . All Rights Reserved.
        </>
      );
    } else {
      setShowFooter(false);
    }
  };

  useEffect(() => {
    updateFooterState();

    const handleStorageChange = () => {
      updateFooterState();
    };
    
    // Listen for changes from other tabs/windows
    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for custom event dispatched by security settings toggle
    window.addEventListener('storageUpdated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('storageUpdated', handleStorageChange);
    };
  }, []);

  if (!showFooter) {
    return null;
  }

  return (
    <footer className="fixed bottom-0 w-full p-4 text-center bg-background/80 backdrop-blur-sm z-10">
      <div className="max-w-7xl mx-auto text-sm text-slate-500/80 dark:text-slate-400/80">
        <p>{footerText}</p>
      </div>
    </footer>
  );
}
