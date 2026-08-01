import { paint, Color, ColorFn } from '../core/ansi.js';
import { Component } from './base.js';
import { stringLength } from '../utils/string.js';

export interface TableOptions {
  headers?: string[];
  rows?: string[][];
  colWidths?: number[];
  align?: ('left' | 'center' | 'right')[] | 'left' | 'center' | 'right';
  borderStyle?: 'single' | 'double' | 'round' | 'thin' | 'none';
}

const BORDERS = {
  single: { tl: '+', tr: '+', bl: '+', br: '+', h: '-', v: '|', ml: '+', mr: '+', mm: '+', tm: '+', bm: '+' },
  double: { tl: '╔', tr: '╗', bl: '╚', br: '╝', h: '═', v: '║', ml: '╠', mr: '╣', mm: '╬', tm: '╦', bm: '╩' },
  round:  { tl: '╭', tr: '╮', bl: '╰', br: '╯', h: '─', v: '│', ml: '├', mr: '┤', mm: '┼', tm: '┬', bm: '┴' },
  thin:   { tl: '┌', tr: '┐', bl: '└', br: '┘', h: '─', v: '│', ml: '├', mr: '┤', mm: '┼', tm: '┬', bm: '┴' },
  none:   { tl: ' ', tr: ' ', bl: ' ', br: ' ', h: ' ', v: ' ', ml: ' ', mr: ' ', mm: ' ', tm: ' ', bm: ' ' }
};

export class Table extends Component {
  private headers: string[];
  private rows: string[][];
  private colWidths: number[];
  private align: ('left' | 'center' | 'right')[] | 'left' | 'center' | 'right';
  private borderStyle: 'single' | 'double' | 'round' | 'thin' | 'none';

  constructor(options: TableOptions = {}) {
    super();
    this.headers = options.headers || [];
    this.rows = options.rows || [];
    this.colWidths = options.colWidths || [];
    this.align = options.align || 'left';
    this.borderStyle = options.borderStyle || 'single';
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

  private getAlign(idx: number): 'left' | 'center' | 'right' {
    if (Array.isArray(this.align)) {
      return this.align[idx] || 'left';
    }
    return this.align;
  }

  public render(): string {
    const widths = this.calculateWidths();
    const chars = BORDERS[this.borderStyle];

    const drawLine = (left: string, mid: string, right: string): string => {
      if (this.borderStyle === 'none') return '';
      return left + widths.map(w => chars.h.repeat(w)).join(mid) + right;
    };

    const drawRow = (row: string[], isHeader: boolean = false): string => {
      const formatted = row.map((cell, idx) => {
        const str = String(cell || '');
        const cellWidth = widths[idx] || 0;
        const totalPad = cellWidth - stringLength(str);

        let padLeft = 1;
        let padRight = totalPad - 1;

        const alignment = this.getAlign(idx);
        if (alignment === 'right') {
          padLeft = totalPad - 1;
          padRight = 1;
        } else if (alignment === 'center') {
          padLeft = Math.floor(totalPad / 2);
          padRight = totalPad - padLeft;
        }

        if (padLeft < 0) padLeft = 0;
        if (padRight < 0) padRight = 0;

        const cellContent = ' '.repeat(padLeft) + str + ' '.repeat(padRight);
        return isHeader ? paint(cellContent, Color.bold(), Color.cyan()) : cellContent;
      });
      return chars.v + formatted.join(chars.v) + chars.v;
    };

    const lines: string[] = [];

    // Use top-mid intersection 'tm' for the top border line
    const top = drawLine(chars.tl, chars.tm, chars.tr);
    if (top) lines.push(top);

    if (this.headers.length > 0) {
      lines.push(drawRow(this.headers, true));
      const mid = drawLine(chars.ml, chars.mm, chars.mr);
      if (mid) lines.push(mid);
    }

    for (const row of this.rows) {
      lines.push(drawRow(row));
    }

    // Use bottom-mid intersection 'bm' for the bottom border line
    const bottom = drawLine(chars.bl, chars.bm, chars.br);
    if (bottom) lines.push(bottom);

    return lines.filter(line => line !== '').join('\n');
  }
}
