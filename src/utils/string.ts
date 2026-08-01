export function stripAnsi(text: string): string {
  return text.replace(/\x1b\[[0-9;]*[a-zA-Z]/g, '');
}

export function stringLength(text: string): number {
  return stripAnsi(text).length;
}

export interface Token {
  type: 'ansi' | 'newline' | 'space' | 'word';
  value: string;
  length: number;
}

export function wordWrap(text: string, width: number): string {
  if (width <= 0) return text;

  // 1. Tokenize input string
  const tokens: Token[] = [];
  let i = 0;
  const ansiRegex = /^\x1b\[[0-9;]*[a-zA-Z]/;

  while (i < text.length) {
    const remaining = text.substring(i);
    const ansiMatch = remaining.match(ansiRegex);

    if (ansiMatch) {
      tokens.push({ type: 'ansi', value: ansiMatch[0], length: 0 });
      i += ansiMatch[0].length;
    } else if (text[i] === '\n') {
      tokens.push({ type: 'newline', value: '\n', length: 0 });
      i++;
    } else if (text[i] === ' ' || text[i] === '\t') {
      let spaceStr = '';
      while (i < text.length && (text[i] === ' ' || text[i] === '\t')) {
        spaceStr += text[i];
        i++;
      }
      tokens.push({ type: 'space', value: spaceStr, length: spaceStr.length });
    } else {
      let wordStr = '';
      while (i < text.length && text[i] !== '\n' && text[i] !== ' ' && text[i] !== '\t' && !text.substring(i).match(ansiRegex)) {
        wordStr += text[i];
        i++;
      }
      tokens.push({ type: 'word', value: wordStr, length: wordStr.length });
    }
  }

  // 2. Wrap tokens
  const lines: string[] = [];
  let currentLineParts: string[] = [];
  let currentLineLength = 0;
  let activeStyles: string[] = [];

  const endCurrentLine = () => {
    // Re-apply style resets if we have active styling codes in play
    if (activeStyles.length > 0) {
      currentLineParts.push('\x1b[0m');
    }
    lines.push(currentLineParts.join(''));
    currentLineParts = [];
    currentLineLength = 0;
  };

  const startNewLine = () => {
    if (activeStyles.length > 0) {
      currentLineParts.push(activeStyles.join(''));
    }
  };

  // Convert array to dynamic token queue to allow push-backs (e.g. for long word splits)
  const queue: Token[] = [...tokens];

  while (queue.length > 0) {
    const token = queue.shift()!;

    if (token.type === 'ansi') {
      // Track styles
      if (token.value === '\x1b[0m' || token.value === '\x1b[m') {
        activeStyles = [];
      } else {
        activeStyles.push(token.value);
      }
      currentLineParts.push(token.value);
    } else if (token.type === 'newline') {
      endCurrentLine();
      startNewLine();
    } else if (token.type === 'space') {
      if (currentLineLength + token.length <= width) {
        currentLineParts.push(token.value);
        currentLineLength += token.length;
      } else {
        // Discard space at end of line, wrap to new line
        endCurrentLine();
        startNewLine();
      }
    } else if (token.type === 'word') {
      if (currentLineLength + token.length <= width) {
        currentLineParts.push(token.value);
        currentLineLength += token.length;
      } else if (token.length > width && currentLineLength === 0) {
        // Force split word when it exceeds maximum width limit
        const fitLen = width;
        const head = token.value.slice(0, fitLen);
        const tail = token.value.slice(fitLen);

        currentLineParts.push(head);
        endCurrentLine();
        startNewLine();

        // Queue remaining word slice back
        queue.unshift({ type: 'word', value: tail, length: tail.length });
      } else {
        // Wrap word to next line
        endCurrentLine();
        startNewLine();
        // Process word again in next loop iteration
        queue.unshift(token);
      }
    }
  }

  // Handle final open line
  if (currentLineParts.length > 0 || (tokens.length > 0 && tokens[tokens.length - 1].type === 'newline')) {
    if (activeStyles.length > 0) {
      currentLineParts.push('\x1b[0m');
    }
    lines.push(currentLineParts.join(''));
  }

  return lines.join('\n');
}
