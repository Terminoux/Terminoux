// Helper ANSI Escape Codes untuk Terminox

export const ESC = '\x1b[';

export const Cursor = {
  to: (x: number, y: number): string => `${ESC}${y};${x}H`,
  hide: (): string => `${ESC}?25l`,
  show: (): string => `${ESC}?25h`,
  clearScreen: (): string => `${ESC}2J`,
  clearLine: (): string => `${ESC}2K`
};

export type ColorFn = () => string;

export const Color = {
  reset: (): string => `${ESC}0m`,
  bold: (): string => `${ESC}1m`,
  dim: (): string => `${ESC}2m`,

  // Foreground Colors
  black: (): string => `${ESC}30m`,
  red: (): string => `${ESC}31m`,
  green: (): string => `${ESC}32m`,
  yellow: (): string => `${ESC}33m`,
  blue: (): string => `${ESC}34m`,
  magenta: (): string => `${ESC}35m`,
  cyan: (): string => `${ESC}36m`,
  white: (): string => `${ESC}37m`,

  // Background Colors
  bgBlack: (): string => `${ESC}40m`,
  bgRed: (): string => `${ESC}41m`,
  bgGreen: (): string => `${ESC}42m`,
  bgYellow: (): string => `${ESC}43m`,
  bgBlue: (): string => `${ESC}44m`,
  bgMagenta: (): string => `${ESC}45m`,
  bgCyan: (): string => `${ESC}46m`,
  bgWhite: (): string => `${ESC}47m`
};

export function paint(text: string, ...styles: string[]): string {
  return `${styles.join('')}${text}${Color.reset()}`;
}
