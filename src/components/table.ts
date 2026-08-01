import { paint, Color } from '../core/ansi.js';
import { Component } from './base.js';
import { stringLength } from '../utils/string.js';

export interface TableOptions {
  headers?: string[];
  rows?: string[][];
  colWidths?: number[];
}

export class Table extends Component {
  private headers: string[];
  private rows: string[][];
  private colWidths: number[];

  constructor(options: TableOptions = {}) {
    super();
    this.headers = options.headers || [];
    this.rows = options.rows || [];
    this.colWidths = options.colWidths || [];
  }

  private calculateWidths(): number[] {
    const widths = this.headers.map(h => stringLength(h));
    for (const row of this.rows) {
      for (let i = 0; i < row.length; i++) {
        const cellStr = String(row[i] || '');
        const cellLen = stringLength(cellStr);
        if (cellLen > (widths[i] || 0)) {
          widths[i] = cellLen;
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
        const pad = widths[idx] - stringLength(str);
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
