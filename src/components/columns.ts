import { Component } from './base.js';
import { stringLength } from '../utils/string.js';

export interface ColumnsOptions {
  gap?: number;
  align?: 'top' | 'middle' | 'bottom';
  widths?: number[];
}

export class Columns extends Component {
  private renderables: (Component | string)[];
  private gap: number;
  private align: 'top' | 'middle' | 'bottom';
  private widths?: number[];

  constructor(renderables: (Component | string)[], options: ColumnsOptions = {}) {
    super();
    this.renderables = renderables;
    this.gap = options.gap !== undefined ? options.gap : 2;
    this.align = options.align || 'top';
    this.widths = options.widths;
  }

  public render(width?: number): string {
    const totalCols = this.renderables.length;
    if (totalCols === 0) return '';

    const gapSpaces = ' '.repeat(this.gap);
    const totalGapWidth = this.gap * (totalCols - 1);

    // Calculate width for each column
    let colWidths: number[] = [];
    if (width !== undefined) {
      const remainingWidth = Math.max(0, width - totalGapWidth);
      if (this.widths) {
        colWidths = this.widths.map(w => Math.floor((w / this.widths!.reduce((a, b) => a + b, 0)) * remainingWidth));
      } else {
        const equalWidth = Math.floor(remainingWidth / totalCols);
        colWidths = Array(totalCols).fill(equalWidth);
      }
    }

    // Render individual components to their line arrays
    const colLines: string[][] = this.renderables.map((r, idx) => {
      const colWidth = colWidths[idx]; // undefined if width is undefined
      const renderedStr = typeof r === 'string' ? r : r.render(colWidth);
      return renderedStr.split('\n');
    });

    // Find the max height (number of lines)
    const maxHeight = Math.max(...colLines.map(lines => lines.length));

    // Calculate actual printed widths of columns (without ANSI escape characters)
    const printedColWidths = colLines.map((lines, idx) => {
      if (colWidths[idx] !== undefined) {
        return colWidths[idx];
      }
      return Math.max(...lines.map(line => stringLength(line)));
    });

    // Assemble line-by-line
    const outputLines: string[] = [];

    for (let lineIdx = 0; lineIdx < maxHeight; lineIdx++) {
      const lineSegments: string[] = [];

      for (let colIdx = 0; colIdx < totalCols; colIdx++) {
        const lines = colLines[colIdx];
        const colWidth = printedColWidths[colIdx];

        let lineSegment = '';
        let targetLineIdx = lineIdx;

        // Alignment logic
        if (this.align === 'bottom') {
          targetLineIdx = lineIdx - (maxHeight - lines.length);
        } else if (this.align === 'middle') {
          targetLineIdx = lineIdx - Math.floor((maxHeight - lines.length) / 2);
        }

        if (targetLineIdx >= 0 && targetLineIdx < lines.length) {
          lineSegment = lines[targetLineIdx];
        }

        // Padding to ensure equal column size
        const currentLen = stringLength(lineSegment);
        if (currentLen < colWidth) {
          lineSegment = lineSegment + ' '.repeat(colWidth - currentLen);
        } else if (currentLen > colWidth) {
          // Truncate if it exceeds (only if width constraint was provided)
          if (width !== undefined) {
            lineSegment = lineSegment.substring(0, colWidth);
          }
        }

        lineSegments.push(lineSegment);
      }

      outputLines.push(lineSegments.join(gapSpaces));
    }

    return outputLines.join('\n');
  }
}
