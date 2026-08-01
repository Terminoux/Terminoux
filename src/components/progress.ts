import { paint, Color, ColorFn } from '../core/ansi.js';
import { Component } from './base.js';

export interface ProgressBarOptions {
  width?: number;
  completeChar?: string;
  incompleteChar?: string;
  color?: ColorFn;
}

export class ProgressBar extends Component {
  private width: number;
  private completeChar: string;
  private incompleteChar: string;
  private color: ColorFn;

  constructor(options: ProgressBarOptions = {}) {
    super();
    this.width = options.width || 30;
    this.completeChar = options.completeChar || '█';
    this.incompleteChar = options.incompleteChar || '░';
    this.color = options.color || Color.green;
  }

  public render(value: number, max: number = 100): string {
    const percentage = Math.min(Math.max(value / max, 0), 1);
    const completeLength = Math.round(percentage * this.width);
    const incompleteLength = this.width - completeLength;

    const bar = this.completeChar.repeat(completeLength);
    const bg = this.incompleteChar.repeat(incompleteLength);
    const percentText = ` ${Math.round(percentage * 100)}%`;

    return paint(bar, this.color()) + paint(bg, Color.dim()) + percentText;
  }
}
