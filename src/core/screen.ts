import { Cursor } from './ansi.js';

export class Screen {
  public width: number;
  public height: number;
  private onResizeCallback?: () => void;

  constructor() {
    this.width = process.stdout.columns || 80;
    this.height = process.stdout.rows || 24;

    process.stdout.on('resize', () => {
      this.width = process.stdout.columns || 80;
      this.height = process.stdout.rows || 24;
      if (this.onResizeCallback) this.onResizeCallback();
    });
  }

  public onResize(callback: () => void): void {
    this.onResizeCallback = callback;
  }

  public clear(): void {
    process.stdout.write(Cursor.clearScreen());
    process.stdout.write(Cursor.to(1, 1));
  }

  public write(text: string, x?: number, y?: number): void {
    if (x !== undefined && y !== undefined) {
      const lines = text.split('\n');
      lines.forEach((line, idx) => {
        process.stdout.write(Cursor.to(x, y + idx) + line);
      });
    } else {
      process.stdout.write(text);
    }
  }

  public hideCursor(): void {
    process.stdout.write(Cursor.hide());
  }

  public showCursor(): void {
    process.stdout.write(Cursor.show());
  }
}
