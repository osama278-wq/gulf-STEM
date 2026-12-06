import React from 'react';
import type { Language } from '../types';

/**
 * Isolates Latin technical tokens, hyphenated hardware specs (12-bit, HC-SR04, Wi-Fi),
 * pin names (GND, 5V, 3V3, GPIO34, ~D9, A0), C++ identifiers, and numeric units inside
 * <bdi dir="ltr"> when rendering Arabic prose so RTL punctuation never scrambles notation.
 */
const TECH_TOKEN_REGEX =
  /((?:\b\d+(?:\.\d+)?-[A-Za-z]+)|(?:[~]?[A-Za-z][A-Za-z0-9_/.+()-]*(?:[\s-]+[A-Za-z0-9_/.+()-]+)*)|(?:\b\d+(?:\.\d+)?\s*(?:kΩ|MΩ|Ω|mA|V|Hz|kHz|MHz|bps|ppm|cm|°C|ms|µs|%)(?:[/-]\d+(?:\.\d+)?\s*(?:kΩ|MΩ|Ω|mA|V|Hz|kHz|MHz|bps|ppm|cm|°C|ms|µs|%))*))/g;

interface BidiTextProps {
  text: string;
  lang: Language;
  className?: string;
  plain?: boolean;
}

export const BidiText: React.FC<BidiTextProps> = ({
  text,
  lang,
  className,
  plain = false,
}) => {
  if (lang === 'en') {
    return <span className={className}>{text}</span>;
  }

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const regex = new RegExp(TECH_TOKEN_REGEX.source, 'g');

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    parts.push(
      <bdi
        key={`${match.index}-${token}`}
        dir="ltr"
        className={
          plain
            ? 'inline-block'
            : 'inline-block font-mono text-[0.92em] px-0.5 text-teal-800 dark:text-teal-300'
        }
      >
        {token}
      </bdi>,
    );
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <span className={className}>{parts}</span>;
};
