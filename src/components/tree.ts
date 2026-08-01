import { Component } from './base.js';
import { paint, Color, ColorFn } from '../core/ansi.js';

export interface TreeOptions {
  lineColor?: ColorFn;
}

export class Tree extends Component {
  public label: string | Component;
  public children: Tree[] = [];
  private lineColor: ColorFn;

  constructor(label: string | Component, options: TreeOptions = {}) {
    super();
    this.label = label;
    this.lineColor = options.lineColor || Color.dim;
  }

  public add(child: string | Component | Tree): Tree {
    let node: Tree;
    if (child instanceof Tree) {
      node = child;
    } else {
      node = new Tree(child, { lineColor: this.lineColor });
    }
    this.children.push(node);
    return node;
  }

  public render(width?: number): string {
    return this.renderNode('', true, width).join('\n');
  }

  private renderNode(prefix: string, isLast: boolean, width?: number): string[] {
    const lines: string[] = [];
    const labelStr = typeof this.label === 'string' ? this.label : this.label.render(widthForComponent(this.label, prefix, width));
    const labelLines = labelStr.split('\n');

    labelLines.forEach((line, index) => {
      if (prefix === '') {
        lines.push(line);
      } else {
        const marker = index === 0 ? (isLast ? '└── ' : '├── ') : (isLast ? '    ' : '│   ');
        lines.push(prefix + paint(marker, this.lineColor()) + line);
      }
    });

    const childPrefix = prefix === '' ? '' : prefix + (isLast ? '    ' : '│   ');
    this.children.forEach((child, index) => {
      const childIsLast = index === this.children.length - 1;
      lines.push(...child.renderNode(childPrefix, childIsLast, width));
    });

    return lines;
  }
}

function widthForComponent(comp: Component, prefix: string, totalWidth?: number): number | undefined {
  if (totalWidth === undefined) return undefined;
  const prefixLength = prefix.length + 4; // Tree markers are 4 characters wide
  return Math.max(0, totalWidth - prefixLength);
}
