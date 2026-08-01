import { Component } from './base.js';
import { paint, Color, ColorFn } from '../core/ansi.js';
import { stringLength, wordWrap } from '../utils/string.js';

export interface BoxOptions {
  title?: string;
  borderColor?: ColorFn;
  titleColor?: ColorFn;
  padding?: number;
  borderStyle?: 'single' | 'double' | 'round';
  wrap?: boolean;
  width?: number;
}

const BORDERS = {
  single: { tl: '┌', tr: '┐', bl: '└', br: '┘', h: '─', v: '│' },
  double: { tl: '╔', tr: '╗', bl: '╚', br: '╝', h: '═', v: '║' },
  round:  { tl: '╭', tr: '╮', bl: '╰', br: '╯', h: '─', v: '│' }
};

export class Box extends Component {
  private content: string;
  private title?: string;
  private borderColor: ColorFn;
  private titleColor: ColorFn;
  private padding: number;
  private borderStyle: 'single' | 'double' | 'round';
  private wrap: boolean;
  private fixedWidth?: number;

  constructor(content: string, options: BoxOptions = {}) {
    super();
    this.content = content;
    this.title = options.title;
    this.borderColor = options.borderColor || Color.white;
    this.titleColor = options.titleColor || Color.cyan;
    this.padding = options.padding !== undefined ? options.padding : 1;
    this.borderStyle = options.borderStyle || 'single';
    this.wrap = options.wrap !== undefined ? options.wrap : false;
    this.fixedWidth = options.width;
  }

  public render(width?: number): string {
    const targetWidth = width !== undefined ? width : this.fixedWidth;
    const chars = BORDERS[this.borderStyle];

    let contentToRender = this.content;
    let insideWidth = 0;

    // Calculate inside width first
    if (targetWidth !== undefined) {
      insideWidth = Math.max(0, targetWidth - 2 - (this.padding * 2));
      if (this.wrap) {
        contentToRender = wordWrap(this.content, insideWidth);
      }
    }

    const lines = contentToRender.split('\n');

    if (targetWidth === undefined) {
      const maxLineLen = Math.max(...lines.map(line => stringLength(line)));
      const titleLen = this.title ? stringLength(this.title) + 2 : 0;
      insideWidth = Math.max(maxLineLen, titleLen);
    }

    // Top border with optional title
    let topBorder = '';
    if (this.title) {
      const titleStr = ` ${this.title} `;
      const titleWidth = stringLength(titleStr);

      // Ensure box can accommodate the title length
      if (insideWidth + (this.padding * 2) < titleWidth) {
        insideWidth = Math.max(insideWidth, titleWidth - (this.padding * 2));
      }

      const totalInside = insideWidth + (this.padding * 2);
      const remaining = Math.max(0, totalInside - titleWidth);

      if (remaining >= 2) {
        const leftLen = Math.floor(remaining / 2);
        const rightLen = remaining - leftLen;
        const leftPart = paint(chars.tl + chars.h.repeat(leftLen), this.borderColor());
        const titlePart = paint(titleStr, this.titleColor());
        const rightPart = paint(chars.h.repeat(rightLen) + chars.tr, this.borderColor());
        topBorder = leftPart + titlePart + rightPart;
      } else {
        const leftPart = paint(chars.tl, this.borderColor());
        const titlePart = paint(titleStr.substring(0, Math.max(0, totalInside)), this.titleColor());
        const rightPart = paint(chars.tr, this.borderColor());
        topBorder = leftPart + titlePart + rightPart;
      }
    } else {
      topBorder = paint(chars.tl + chars.h.repeat(insideWidth + (this.padding * 2)) + chars.tr, this.borderColor());
    }

    // Padding lines
    const padLine = paint(chars.v, this.borderColor()) + ' '.repeat(insideWidth + (this.padding * 2)) + paint(chars.v, this.borderColor());
    const padLines = Array(this.padding).fill(padLine);

    // Content lines
    const contentLines = lines.map(line => {
      let formattedLine = line;
      const currentLen = stringLength(line);
      if (currentLen > insideWidth) {
        formattedLine = line.substring(0, insideWidth);
      } else {
        formattedLine = line + ' '.repeat(insideWidth - currentLen);
      }
      const spaces = ' '.repeat(this.padding);
      return paint(chars.v, this.borderColor()) + spaces + formattedLine + spaces + paint(chars.v, this.borderColor());
    });

    // Bottom border
    const bottomBorder = paint(chars.bl + chars.h.repeat(insideWidth + (this.padding * 2)) + chars.br, this.borderColor());

    const allLines = [
      topBorder,
      ...padLines,
      ...contentLines,
      ...padLines,
      bottomBorder
    ];

    return allLines.join('\n');
  }
}
