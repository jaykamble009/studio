
'use client';
import { useEffect, useState } from 'react';

export function Footer() {
  const [showFooter, setShowFooter] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isProtected, setIsProtected] = useState(false);

  useEffect(() => {
    const updateFooterState = () => {
      const lockdownActive = localStorage.getItem('systemLockdownActive') === 'true';
      const showCredit = localStorage.getItem('showDevCredit');
      const shouldShowCredit = showCredit === null ? true : showCredit === 'true';

      setIsProtected(lockdownActive);

      if (lockdownActive) {
        setShowFooter(true);
        setIsExpanded(true); // Always show full text in lockdown
      } else if (shouldShowCredit) {
        setShowFooter(true);
      } else {
        setShowFooter(false);
      }
    };

    // Run on initial mount
    updateFooterState();

    // Listen for changes from other tabs/windows
    window.addEventListener('storage', updateFooterState);
    // Listen for changes from the security settings component
    window.addEventListener('storageUpdated', updateFooterState);

    // Cleanup listeners
    return () => {
      window.removeEventListener('storage', updateFooterState);
      window.removeEventListener('storageUpdated', updateFooterState);
    };
  }, []);

  const toggleFooter = () => {
    if (!isProtected) {
      setIsExpanded(!isExpanded);
    }
  };

  const shortText = '© 2025 EventPass System — Developed by Jay Kamble. All Rights Reserved...';
  const longText = '© 2025 EventPass System — Developed by Jay Kamble. All Rights Reserved. Unauthorized copying or reuse is prohibited.';
  
  if (!showFooter) {
    return null;
  }

  return (
    <footer
      className="fixed bottom-0 w-full p-2 text-center bg-background/80 backdrop-blur-sm z-10 cursor-pointer"
      onClick={toggleFooter}
    >
      <div className="max-w-7xl mx-auto text-xs text-slate-500/80 dark:text-slate-400/80 transition-all duration-300">
        <p>
            {isProtected
            ? '© 2025 EventPass System — System Protected'
            : (
                <>
                {isExpanded ? (
                    <span>{longText}</span>
                ) : (
                    <span>{shortText}</span>
                )}
                </>
            )
            }
        </p>
      </div>
    </footer>
  );
}
