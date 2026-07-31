import { paint, Color } from '../core/ansi.js';

export interface TableOptions {
  headers?: string[];
  rows?: string[][];
  colWidths?: number[];
}

export class Table {
  private headers: string[];
  private rows: string[][];
  private colWidths: number[];

  constructor(options: TableOptions = {}) {
    this.headers = options.headers || [];
    this.rows = options.rows || [];
    this.colWidths = options.colWidths || [];
  }

  private calculateWidths(): number[] {
    const widths = this.headers.map(h => h.length);
    for (const row of this.rows) {
      for (let i = 0; i < row.length; i++) {
        const cellStr = String(row[i] || '');
        if (cellStr.length > (widths[i] || 0)) {
          widths[i] = cellStr.length;
        }
      }
    }
    return widths.map((w, idx) => (this.colWidths[idx] || w) + 2);
  }

  public render(): string {
    const widths = this.calculateWidths();

    const drawLine = (): string => {
      return '+' + widths.map(w => '-'.repeat(w)).join('+') + '+';
    };

    const drawRow = (row: string[], isHeader: boolean = false): string => {
      const formatted = row.map((cell, idx) => {
        const str = String(cell || '');
        const pad = widths[idx] - str.length;
        const padLeft = 1;
        const padRight = pad - padLeft;
        const cellContent = ' '.repeat(padLeft) + str + ' '.repeat(padRight);
        return isHeader ? paint(cellContent, Color.bold(), Color.cyan()) : cellContent;
      });
      return '|' + formatted.join('|') + '|';
    };

    const lines: string[] = [];
    lines.push(drawLine());
    if (this.headers.length > 0) {
      lines.push(drawRow(this.headers, true));
      lines.push(drawLine());
    }
    for (const row of this.rows) {
      lines.push(drawRow(row));
    }
    lines.push(drawLine());

    return lines.join('\n');
  }
}
