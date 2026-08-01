import { paint, Color, ColorFn } from '../core/ansi.js';
import { Component } from './base.js';

export interface MenuOptions {
  items?: string[];
  selectedIndex?: number;
  activeColor?: ColorFn;
}

export interface SelectedItem {
  index: number;
  value: string;
}

export class Menu extends Component {
  private items: string[];
  private selectedIndex: number;
  public activeColor: ColorFn;

  constructor(options: MenuOptions = {}) {
    super();
    this.items = options.items || [];
    this.selectedIndex = options.selectedIndex || 0;
    this.activeColor = options.activeColor || Color.cyan;
  }

  public up(): void {
    if (this.selectedIndex > 0) {
      this.selectedIndex--;
    } else {
      this.selectedIndex = this.items.length - 1;
    }
  }

  public down(): void {
    if (this.selectedIndex < this.items.length - 1) {
      this.selectedIndex++;
    } else {
      this.selectedIndex = 0;
    }
  }

  public selectIndex(idx: number): boolean {
    if (idx >= 0 && idx < this.items.length) {
      this.selectedIndex = idx;
      return true;
    }
    return false;
  }

  public render(): string {
    return this.items.map((item, idx) => {
      const isSelected = idx === this.selectedIndex;
      const prefix = isSelected ? '> ' : '  ';
      const line = `${prefix}${item}`;
      return isSelected ? paint(line, Color.bold(), this.activeColor()) : line;
    }).join('\n');
  }

  public getSelected(): SelectedItem {
    return {
      index: this.selectedIndex,
      value: this.items[this.selectedIndex]
    };
  }
}
