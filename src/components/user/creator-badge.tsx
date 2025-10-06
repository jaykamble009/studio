
import React from 'react';
import { Instagram } from 'lucide-react';

export function CreatorBadge() {
  return (
    <a
      href="https://instagram.com/jay_kamble_009"
      target="_blank"
      rel="noopener noreferrer"
      className="creator-badge group"
    >
      <Instagram className="h-4 w-4 transition-transform group-hover:scale-110" />
      <span className="bg-gradient-to-r from-blue-400 via-pink-500 to-purple-500 bg-clip-text text-transparent">
        Created by Jay Kamble
      </span>
    </a>
  );
}
