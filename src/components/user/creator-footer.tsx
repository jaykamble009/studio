'use client';
import { InstagramLogo } from '../icons/instagram-logo';

export function CreatorFooter() {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2">
      <div className="footer-pill animate-in fade-in-0 duration-1000">
        <div>
          <span>Created by Jay Kamble</span>
          <a
            href="https://instagram.com/jay_kamble_009"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Jay Kamble's Instagram"
            className="transition-transform duration-300 hover:scale-110"
          >
            <InstagramLogo className="h-6 w-6" />
          </a>
        </div>
      </div>
    </div>
  );
}
