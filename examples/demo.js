import {
  Screen,
  listenInput,
  Color,
  paint,
  ProgressBar,
  Table,
  Menu,
  Box,
  Columns,
  Spinner,
  Tree,
  Prompt
} from '../dist/index.js';

const screen = new Screen();
screen.clear();
screen.hideCursor();

const items = [
  '1. Progress Bar Showcase',
  '2. Table Showcase',
  '3. Box & Columns Layout Showcase',
  '4. Tree Layout Showcase',
  '5. Spinner Showcase',
  '6. Prompt Test (Interactive)',
  '7. Word Wrap Showcase (Baru)',
  '8. Ganti Warna Tema',
  '9. Keluar'
];
const menu = new Menu({ items });

let mode = 'menu'; // 'menu', 'progress', 'table', 'box_cols', 'tree', 'spinner', 'prompt_test', 'word_wrap'
let progressValue = 0;
let progressInterval = null;
let selectedTheme = Color.cyan;
let spinnerInstance = null;
let spinnerInterval = null;
let promptOutput = '';

const table = new Table({
  headers: ['ID', 'Nama Proyek', 'Status', 'Bahasa'],
  rows: [
    ['1', 'Terminox', 'Aktif', 'TypeScript'],
    ['2', 'Kopi CLI', 'Pending', 'Go'],
    ['3', 'UI Helper', 'Selesai', 'JavaScript']
  ]
});

// Import wordWrap helper for demo
import { wordWrap } from '../dist/index.js';

// Create Tree structure
const rootDirectory = new Tree('📁 project-root', { lineColor: Color.yellow });
const srcFolder = rootDirectory.add('📁 src');
srcFolder.add('📄 index.ts');
srcFolder.add('📄 core/ansi.ts');
const componentsFolder = srcFolder.add('📁 components');
componentsFolder.add('📄 base.ts');
componentsFolder.add('📄 tree.ts');
rootDirectory.add('📄 package.json');
rootDirectory.add('📄 README.md');

function draw() {
  screen.clear();
  screen.write(paint('=== TERMINOX COMPREHENSIVE DEMO ===', Color.bold(), Color.yellow()), 2, 2);

  if (mode === 'menu') {
    screen.write(paint('Gunakan Panah Atas/Bawah dan Enter:', Color.dim()), 2, 4);
    screen.write(menu.render(), 2, 6);
  } else if (mode === 'progress') {
    const bar = new ProgressBar({ color: selectedTheme });
    screen.write('Proses Simulasi Tugas:', 2, 4);
    screen.write(bar.render(progressValue), 2, 6);
    screen.write(paint('Tekan ESC untuk kembali ke Menu Utama.', Color.dim()), 2, 9);
  } else if (mode === 'table') {
    screen.write('Daftar Proyek (Table Component):', 2, 4);
    screen.write(table.render(), 2, 6);
    screen.write(paint('Tekan ESC untuk kembali.', Color.dim()), 2, 16);
  } else if (mode === 'box_cols') {
    screen.write('Box & Columns Layout (Side-by-side):', 2, 4);

    const b1 = new Box('Ini konten box kiri\nMendukung multi-baris\nBorder bulat', {
      title: 'Box Bulat',
      borderStyle: 'round',
      borderColor: selectedTheme
    });

    const b2 = new Box('Ini konten box kanan\nTipe double border\nJudul kustom', {
      title: 'Box Double',
      borderStyle: 'double',
      borderColor: Color.green,
      titleColor: Color.yellow
    });

    const cols = new Columns([b1, b2], { gap: 6 });
    screen.write(cols.render(), 2, 6);
    screen.write(paint('Tekan ESC untuk kembali.', Color.dim()), 2, 16);
  } else if (mode === 'tree') {
    screen.write('Visualisasi Struktur Pohon (Tree Component):', 2, 4);
    screen.write(rootDirectory.render(), 2, 6);
    screen.write(paint('Tekan ESC untuk kembali.', Color.dim()), 2, 18);
  } else if (mode === 'spinner') {
    screen.write('Animasi Spinner (Loading Indicator):', 2, 4);
    if (spinnerInstance) {
      screen.write(spinnerInstance.render(), 2, 6);
    }
    screen.write(paint('Tekan ESC untuk kembali.', Color.dim()), 2, 9);
  } else if (mode === 'word_wrap') {
    screen.write('Word Wrap Helper Showcase (Before vs After):', 2, 4);

    const longText = `Ini adalah teks yang sangat panjang sekali ${paint('berwarna merah tebal', Color.bold(), Color.red())} dan ${paint('biru tipis', Color.blue())} yang melebihi batas lebar layar terminal.`;

    const beforeBox = new Box(longText, {
      title: 'Sebelum (Terpotong / Overflow)',
      borderColor: Color.red,
      width: 45
    });

    const wrappedText = wordWrap(longText, 41); // Adjust for padding
    const afterBox = new Box(wrappedText, {
      title: 'Sesudah (Terbungkus Rapi)',
      borderColor: Color.green,
      width: 45
    });

    const cols = new Columns([beforeBox, afterBox], { gap: 4 });
    screen.write(cols.render(), 2, 6);
    screen.write(paint('Tekan ESC untuk kembali.', Color.dim()), 2, 22);
  } else if (mode === 'prompt_test') {
    screen.write('Hasil Pengujian Prompt:', 2, 4);
    screen.write(promptOutput, 2, 6);
    screen.write(paint('Tekan ESC untuk kembali.', Color.dim()), 2, 12);
  }
}

// Draw initial state
draw();

let stopListening = null;

function startMainListener() {
  stopListening = listenInput((str, key) => {
    if (mode === 'menu') {
      if (key.name === 'up') {
        menu.up();
        draw();
      } else if (key.name === 'down') {
        menu.down();
        draw();
      } else if (key.name === 'return') {
        const selected = menu.getSelected();
        if (selected.index === 0) {
          mode = 'progress';
          progressValue = 0;
          draw();
          progressInterval = setInterval(() => {
            progressValue += 5;
            if (progressValue > 100) progressValue = 0;
            draw();
          }, 150);
        } else if (selected.index === 1) {
          mode = 'table';
          draw();
        } else if (selected.index === 2) {
          mode = 'box_cols';
          draw();
        } else if (selected.index === 3) {
          mode = 'tree';
          draw();
        } else if (selected.index === 4) {
          mode = 'spinner';
          spinnerInstance = new Spinner({ text: 'Mengunduh paket dependensi...', color: selectedTheme });
          draw();
          spinnerInterval = setInterval(() => {
            spinnerInstance.next();
            draw();
          }, spinnerInstance.interval);
        } else if (selected.index === 5) {
          // Pause main listener during Prompt test
          stopListening();
          runPromptTest();
        } else if (selected.index === 6) {
          mode = 'word_wrap';
          draw();
        } else if (selected.index === 7) {
          // Toggle theme color
          selectedTheme = selectedTheme === Color.cyan ? Color.magenta : Color.cyan;
          menu.activeColor = selectedTheme;
          draw();
        } else if (selected.index === 8) {
          exitDemo();
        }
      }
    } else {
      if (key.name === 'escape') {
        cleanupSubModes();
        mode = 'menu';
        draw();
      }
    }
  });
}

function cleanupSubModes() {
  if (progressInterval) {
    clearInterval(progressInterval);
    progressInterval = null;
  }
  if (spinnerInterval) {
    clearInterval(spinnerInterval);
    spinnerInterval = null;
    spinnerInstance = null;
  }
}

async function runPromptTest() {
  screen.clear();
  screen.showCursor();

  screen.write(paint('=== PENGUJIAN PROMPT INTERAKTIF ===', Color.bold(), Color.yellow()), 2, 2);
  screen.write('', 2, 4); // move line down

  try {
    const name = await Prompt.ask('Siapa nama Anda?');
    const isDeveloper = await Prompt.confirm('Apakah Anda pengembang perangkat lunak?');
    const secretKey = await Prompt.secret('Masukkan pin rahasia Anda (masked)');

    promptOutput = `Nama: ${paint(name, Color.green)}\n` +
                   `Pengembang: ${paint(isDeveloper ? 'Ya' : 'Tidak', Color.cyan)}\n` +
                   `Pin: ${paint(secretKey.replace(/./g, '*'), Color.red)}`;
  } catch (err) {
    promptOutput = `Gagal: ${err.message}`;
  }

  mode = 'prompt_test';
  screen.hideCursor();
  startMainListener();
  draw();
}

function exitDemo() {
  cleanupSubModes();
  if (stopListening) stopListening();
  screen.showCursor();
  screen.clear();
  console.log('Terima kasih telah menggunakan Terminox!');
  process.exit();
}

startMainListener();
