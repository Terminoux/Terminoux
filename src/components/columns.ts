import { Component } from './base.js';
import { stringLength } from '../utils/string.js';

export interface ColumnsOptions {
  gap?: number;
  align?: 'top' | 'middle' | 'bottom';
  widths?: number[];
  wrap?: boolean;
}

export class Columns extends Component {
  private renderables: (Component | string)[];
  private gap: number;
  private align: 'top' | 'middle' | 'bottom';
  private widths?: number[];
  private wrap: boolean;

  constructor(renderables: (Component | string)[], options: ColumnsOptions = {}) {
    super();
    this.renderables = renderables;
    this.gap = options.gap !== undefined ? options.gap : 2;
    this.align = options.align || 'top';
    this.widths = options.widths;
    this.wrap = options.wrap !== undefined ? options.wrap : false;
  }

  public render(width?: number): string {
    const totalCols = this.renderables.length;
    if (totalCols === 0) return '';

    const gapSpaces = ' '.repeat(this.gap);
    const totalGapWidth = this.gap * (totalCols - 1);

    // Dynamic wrap detection
    if (this.wrap && width !== undefined) {
      // Calculate column footprints
      const colWidths = this.renderables.map(r => {
        const rendered = typeof r === 'string' ? r : r.render();
        return Math.max(0, ...rendered.split('\n').map(line => stringLength(line)));
      });

      // Split renderables into rows
      const rows: (Component | string)[][] = [];
      let currentRow: (Component | string)[] = [];
      let currentWidth = 0;

      for (let i = 0; i < totalCols; i++) {
        const colW = colWidths[i];
        const nextWidth = currentWidth + (currentRow.length > 0 ? this.gap : 0) + colW;

        if (nextWidth > width && currentRow.length > 0) {
          rows.push(currentRow);
          currentRow = [this.renderables[i]];
          currentWidth = colW;
        } else {
          currentRow.push(this.renderables[i]);
          currentWidth = nextWidth;
        }
      }
      if (currentRow.length > 0) {
        rows.push(currentRow);
      }

      // Render each row and join vertically
      return rows.map(row => {
        const subCols = new Columns(row, {
          gap: this.gap,
          align: this.align,
          widths: this.widths ? this.widths.slice(0, row.length) : undefined,
          wrap: false
        });
        return subCols.render(width);
      }).join('\n');
    }

    // Default sizing layout logic
    let colWidths: number[] = [];
    if (width !== undefined) {
      const remainingWidth = Math.max(0, width - totalGapWidth);
      if (this.widths && this.widths.length > 0) {
        const totalWeight = this.widths.reduce((a, b) => a + b, 0);
        const weightFactor = totalWeight > 0 ? totalWeight : 1;
        colWidths = this.widths.map(w => Math.floor((w / weightFactor) * remainingWidth));
      } else {
        const equalWidth = Math.floor(remainingWidth / totalCols);
        colWidths = Array(totalCols).fill(equalWidth);
      }
    }

    const colLines: string[][] = this.renderables.map((r, idx) => {
      const colWidth = colWidths[idx];
      const renderedStr = typeof r === 'string' ? r : r.render(colWidth);
      return renderedStr.split('\n');
    });

    const maxHeight = Math.max(...colLines.map(lines => lines.length));

    const printedColWidths = colLines.map((lines, idx) => {
      if (colWidths[idx] !== undefined) {
        return colWidths[idx];
      }
      return Math.max(0, ...lines.map(line => stringLength(line)));
    });

    const outputLines: string[] = [];

    for (let lineIdx = 0; lineIdx < maxHeight; lineIdx++) {
      const lineSegments: string[] = [];

      for (let colIdx = 0; colIdx < totalCols; colIdx++) {
        const lines = colLines[colIdx];
        const colWidth = printedColWidths[colIdx];

        let lineSegment = '';
        let targetLineIdx = lineIdx;

        if (this.align === 'bottom') {
          targetLineIdx = lineIdx - (maxHeight - lines.length);
        } else if (this.align === 'middle') {
          targetLineIdx = lineIdx - Math.floor((maxHeight - lines.length) / 2);
        }

        if (targetLineIdx >= 0 && targetLineIdx < lines.length) {
          lineSegment = lines[targetLineIdx];
        }

        const currentLen = stringLength(lineSegment);
        if (currentLen < colWidth) {
          lineSegment = lineSegment + ' '.repeat(colWidth - currentLen);
        } else if (currentLen > colWidth && width !== undefined) {
          lineSegment = lineSegment.substring(0, colWidth);
        }

        lineSegments.push(lineSegment);
      }

      outputLines.push(lineSegments.join(gapSpaces));
    }

    return outputLines.join('\n');
  }
}
