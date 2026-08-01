import { listenInput } from '../core/input.js';
import { paint, Color } from '../core/ansi.js';

export interface PromptOptions {
  defaultValue?: string;
  mask?: string;
  validate?: (val: string) => boolean | string;
}

export class Prompt {
  public static ask(question: string, options: PromptOptions = {}): Promise<string> {
    return new Promise((resolve) => {
      const defaultValue = options.defaultValue || '';
      const promptText = question + (options.defaultValue ? ` (${options.defaultValue})` : '') + ': ';
      process.stdout.write(promptText);

      let input = '';

      const stop = listenInput((str, key) => {
        if (key.name === 'return' || key.name === 'enter') {
          const finalVal = input || defaultValue;
          if (options.validate) {
            const validationResult = options.validate(finalVal);
            if (validationResult !== true) {
              process.stdout.write('\n');
              const errMsg = typeof validationResult === 'string' ? validationResult : 'Input tidak valid';
              process.stdout.write(paint(`⚠ ${errMsg}\n`, Color.red()));
              process.stdout.write(promptText);
              input = '';
              return;
            }
          }
          process.stdout.write('\n');
          stop();
          resolve(finalVal);
          return;
        }

        if (key.name === 'backspace') {
          if (input.length > 0) {
            input = input.slice(0, -1);
            process.stdout.write('\b \b');
          }
          return;
        }

        // Handle text character
        if (str && str.length === 1 && !key.ctrl && !key.meta) {
          input += str;
          if (options.mask !== undefined) {
            process.stdout.write(options.mask);
          } else {
            process.stdout.write(str);
          }
        }
      });
    });
  }

  public static async confirm(question: string, defaultVal: boolean = true): Promise<boolean> {
    const suffix = defaultVal ? '[Y/n]' : '[y/N]';
    const res = await this.ask(`${question} ${suffix}`, { defaultValue: defaultVal ? 'y' : 'n' });
    return res.toLowerCase().startsWith('y');
  }

  public static secret(question: string, options: PromptOptions = { mask: '*' }): Promise<string> {
    return this.ask(question, { ...options, mask: options.mask || '*' });
  }
}
