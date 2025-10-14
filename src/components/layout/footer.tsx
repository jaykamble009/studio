
export function Footer() {
  return (
    <footer className="fixed bottom-0 left-0 w-full p-4 text-center bg-transparent pointer-events-none">
      <div className="max-w-7xl mx-auto text-sm text-slate-500/80 dark:text-slate-400/80">
        <p className="pointer-events-auto">
          Developed by{' '}
          <a
            href="https://instagram.com/jay_kamble_009"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-slate-600 dark:text-slate-300 animate-footer-glow"
          >
            Jay Kamble
          </a>{' '}
          &copy; 2025
        </p>
      </div>
    </footer>
  );
}
