import React from 'react';

/**
 * Arab Gulf STEM Lab mark: a falaj channel arcing between two gold solder pads,
 * with the source node at the crest — water engineering meets circuit design.
 */
export const BrandMark: React.FC<{ size?: number; className?: string }> = ({ size = 32, className }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className={className}>
    <rect width="32" height="32" rx="8" fill="#070d1c" />
    <path d="M6 21c4 0 5-10 10-10s6 10 10 10" fill="none" stroke="#35a4d2" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="6" cy="21" r="2.4" fill="#f2b33d" />
    <circle cx="26" cy="21" r="2.4" fill="#f2b33d" />
    <circle cx="16" cy="11" r="2.4" fill="#ffffff" />
  </svg>
);
