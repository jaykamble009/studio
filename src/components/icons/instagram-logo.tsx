import { cn } from "@/lib/utils";

export function InstagramLogo({ className }: { className?: string }) {
  return (
    <div className={cn("relative group", className)}>
      <div className="absolute -inset-0.5 bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 rounded-lg blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-tilt"></div>
      <svg
        className="relative"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="instagram-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" style={{ stopColor: '#feda75' }} />
            <stop offset="25%" style={{ stopColor: '#fa7e1e' }} />
            <stop offset="50%" style={{ stopColor: '#d62976' }} />
            <stop offset="75%" style={{ stopColor: '#962fbf' }} />
            <stop offset="100%" style={{ stopColor: '#4f5bd5' }} />
          </linearGradient>
        </defs>
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" stroke="url(#instagram-gradient)" strokeWidth="2.5" fill="none"></rect>
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke="url(#instagram-gradient)" strokeWidth="2.5"></path>
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" stroke="url(#instagram-gradient)" strokeWidth="3"></line>
      </svg>
    </div>
  );
}
