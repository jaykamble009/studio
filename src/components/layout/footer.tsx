
export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-slate-100 dark:bg-slate-900/50 p-4 mt-auto shadow-inner">
      <div className="max-w-7xl mx-auto text-center text-sm text-slate-600 dark:text-slate-400">
        <p>&copy; {currentYear} EventPass. All rights reserved.</p>
        <p className="mt-1">
          Created by{' '}
          <a
            href="https://instagram.com/jay_kamble_009"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium hover:underline text-primary"
          >
            Jay Kamble
          </a>
        </p>
      </div>
    </footer>
  );
}
