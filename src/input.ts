import readline from 'readline';

export interface KeypressKey {
  name: string;
  ctrl: boolean;
  meta: boolean;
  shift: boolean;
  sequence: string;
}

export type KeypressCallback = (str: string | undefined, key: KeypressKey) => void;

export function listenInput(callback: KeypressCallback): () => void {
  readline.emitKeypressEvents(process.stdin);
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(true);
  }
  process.stdin.resume();

  const handler = (str: string | undefined, key: KeypressKey) => {
    // Exit on Ctrl+C
    if (key.ctrl && key.name === 'c') {
      if (process.stdin.isTTY) {
        process.stdin.setRawMode(false);
      }
      process.stdin.pause();
      process.exit();
    }
    callback(str, key);
  };

  process.stdin.on('keypress', handler);

  return () => {
    process.stdin.off('keypress', handler);
    if (process.stdin.isTTY) {
      process.stdin.setRawMode(false);
    }
    process.stdin.pause();
  };
}
