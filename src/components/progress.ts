import { paint, Color, ColorFn } from '../core/ansi.js';
import { Component } from './base.js';

export interface ProgressBarOptions {
  width?: number;
  completeChar?: string;
  incompleteChar?: string;
  color?: ColorFn;
  showEta?: boolean;
}

export class ProgressBar extends Component {
  private width: number;
  private completeChar: string;
  private incompleteChar: string;
  private color: ColorFn;
  private showEta: boolean;
  private startTime: number | null = null;

  constructor(options: ProgressBarOptions = {}) {
    super();
    this.width = options.width || 30;
    this.completeChar = options.completeChar || '█';
    this.incompleteChar = options.incompleteChar || '░';
    this.color = options.color || Color.green;
    this.showEta = options.showEta || false;
  }

  public reset(): void {
    this.startTime = null;
  }

  public render(value: number, max: number = 100): string {
    if (this.startTime === null && value > 0) {
      this.startTime = Date.now();
    }

    const percentage = Math.min(Math.max(value / (max || 1), 0), 1);
    const completeLength = Math.round(percentage * this.width);
    const incompleteLength = this.width - completeLength;

    const bar = this.completeChar.repeat(completeLength);
    const bg = this.incompleteChar.repeat(incompleteLength);
    const percentText = ` ${Math.round(percentage * 100)}%`;

    let etaText = '';
    if (this.showEta && this.startTime !== null && percentage > 0.001 && percentage < 1) {
      const elapsed = Date.now() - this.startTime;
      if (elapsed > 0) {
        const totalEstimated = elapsed / percentage;
        const remaining = Math.max(0, totalEstimated - elapsed);
        const remainingSeconds = Math.round(remaining / 1000);

        // Speed calculation (units completed per second)
        const speed = value / (elapsed / 1000);
        etaText = ` | Speed: ${speed.toFixed(1)}/s | ETA: ${remainingSeconds}s`;
      }
    } else if (this.showEta && percentage === 1) {
      etaText = ' | Selesai';
    }

    return paint(bar, this.color()) + paint(bg, Color.dim()) + percentText + etaText;
  }
}
