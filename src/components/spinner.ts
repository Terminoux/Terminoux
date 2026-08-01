import { Component } from './base.js';
import { paint, Color, ColorFn, Cursor } from '../core/ansi.js';

export interface SpinnerOptions {
  frames?: string[];
  preset?: keyof typeof SPINNER_PRESETS;
  interval?: number;
  color?: ColorFn;
  text?: string;
}

const SPINNER_PRESETS = {
  dots: ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'],
  line: ['-', '\\', '|', '/'],
  circle: ['◐', '◓', '◑', '◒'],
  clock: ['🕐', '🕑', '🕒', '🕓', '🕔', '🕕', '🕖', '🕗', '🕘', '🕙', '🕚', '🕛'],
  arrows: ['←', '↖', '↑', '↗', '→', '↘', '↓', '↙']
};

export class Spinner extends Component {
  public static PRESETS = SPINNER_PRESETS;

  private frames: string[];
  private currentFrame: number = 0;
  private color: ColorFn;
  private text: string;
  public interval: number;

  constructor(options: SpinnerOptions = {}) {
    super();
    const presetName = options.preset || 'dots';
    this.frames = options.frames || SPINNER_PRESETS[presetName] || SPINNER_PRESETS.dots;
    this.interval = options.interval || 80;
    this.color = options.color || Color.cyan;
    this.text = options.text || 'Loading...';
  }

  public next(): void {
    this.currentFrame = (this.currentFrame + 1) % this.frames.length;
  }

  public render(): string {
    const frameText = paint(this.frames[this.currentFrame], this.color());
    return `${frameText} ${this.text}`;
  }

  public start(writeStream: (text: string) => void = process.stdout.write.bind(process.stdout)): NodeJS.Timeout {
    writeStream(Cursor.hide());
    writeStream('\r' + Cursor.clearLine() + this.render());

    const timer = setInterval(() => {
      this.next();
      writeStream('\r' + Cursor.clearLine() + this.render());
    }, this.interval);

    return timer;
  }

  public stop(timer: NodeJS.Timeout, clearLine = true, writeStream: (text: string) => void = process.stdout.write.bind(process.stdout)): void {
    clearInterval(timer);
    writeStream(Cursor.show());
    if (clearLine) {
      writeStream('\r' + Cursor.clearLine());
    } else {
      writeStream('\n');
    }
  }
}
