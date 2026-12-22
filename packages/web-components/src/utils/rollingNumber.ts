/** One character of a formatted number, with a key that follows its place. */
export interface RollingPart {
  /** Counted from the decimal point, so the ones digit stays the ones digit. */
  key: string;
  type: 'digit' | 'symbol';
  value: string;
}

export interface RollingNumberText {
  /** The whole formatted number, for assistive technology. */
  text: string;
  parts: RollingPart[];
}

/** Format `value` and split it into characters that can roll on their own. */
export function rollingNumber(
  value: number,
  locale?: string,
  format?: Intl.NumberFormatOptions,
): RollingNumberText {
  // The reels hold 0–9, so other digit shapes are not used.
  const formatted = new Intl.NumberFormat(locale, {
    ...format,
    numberingSystem: 'latn',
  } as Intl.NumberFormatOptions).formatToParts(value);

  let place = formatted.reduce((n, p) => (p.type === 'integer' ? n + p.value.length : n), 0);
  const parts: RollingPart[] = [];
  for (const { type, value: chars } of formatted) {
    if (type === 'integer' || type === 'fraction') {
      for (const digit of chars) {
        place -= 1;
        parts.push({ key: `digit${place}`, type: 'digit', value: digit });
      }
    } else {
      parts.push({ key: `${type}${place}`, type: 'symbol', value: chars });
    }
  }
  return { text: formatted.map((p) => p.value).join(''), parts };
}
