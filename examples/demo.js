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
  Prompt,
  wordWrap
} from '../dist/index.js';

const screen = new Screen();
screen.clear();
screen.hideCursor();

const items = [
  '1. Progress Bar (ETA/Speed)',
  '2. Table (Alignment & Borders)',
  '3. Box Auto-Wrap Showcase',
  '4. Tree with Nested Box/Table',
  '5. Spinner Presets Showcase',
  '6. Interactive Prompt (w/ Validation)',
  '7. Columns Wrap Downwards',
  '8. Ganti Warna Tema',
  '9. Keluar'
];
const menu = new Menu({ items });

let mode = 'menu';
let progressValue = 0;
let progressInterval = null;
let selectedTheme = Color.cyan;
let spinnerInstance = null;
let spinnerInterval = null;
let promptOutput = '';
let speedAndEtaProgress = null;

// Table Options Showcase
const table = new Table({
  headers: ['ID', 'Nama Proyek', 'Status', 'Bahasa'],
  rows: [
    ['1', 'Terminox', 'Aktif', 'TypeScript'],
    ['2', 'Kopi CLI', 'Pending', 'Go'],
    ['3', 'UI Helper', 'Selesai', 'JavaScript']
  ],
  align: ['center', 'left', 'center', 'right'],
  borderStyle: 'round'
});

// Create Tree structure with nested Box / Table inside branches
const rootDirectory = new Tree('📁 project-root', { lineColor: Color.yellow });
const srcFolder = rootDirectory.add('📁 src');
srcFolder.add('📄 index.ts');

const componentsFolder = srcFolder.add('📁 components');
// Nested Box Component inside Tree!
const boxNested = new Box('Tree now supports UI components!', {
  title: 'Box di dalam Tree',
  borderStyle: 'single',
  borderColor: Color.magenta
});
componentsFolder.add(boxNested);

rootDirectory.add('📄 package.json');

function draw() {
  screen.clear();
  screen.write(paint('=== TERMINOX UPGRADED UI COMPREHENSIVE DEMO ===', Color.bold(), Color.yellow()), 2, 2);

  if (mode === 'menu') {
    screen.write(paint('Gunakan Panah Atas/Bawah, Enter, atau Angka (1-9):', Color.dim()), 2, 4);
    screen.write(menu.render(), 2, 6);
  } else if (mode === 'progress') {
    screen.write('Proses Simulasi Tugas (ProgressBar dengan ETA dan Kecepatan):', 2, 4);
    if (speedAndEtaProgress) {
      screen.write(speedAndEtaProgress.render(progressValue), 2, 6);
    }
    screen.write(paint('Tekan ESC untuk kembali ke Menu Utama.', Color.dim()), 2, 9);
  } else if (mode === 'table') {
    screen.write('Daftar Proyek (Table alignment round border):', 2, 4);
    screen.write(table.render(), 2, 6);
    screen.write(paint('Tekan ESC untuk kembali.', Color.dim()), 2, 16);
  } else if (mode === 'box_cols') {
    screen.write('Box Auto-Wrap Showcase (wrap: true):', 2, 4);

    const longContent = 'Ini adalah teks yang sangat panjang sekali sengaja dibuat untuk mendemonstrasikan fitur auto-wrap baru yang dimiliki oleh komponen Box. Tanpa wrap, teks ini akan overflow keluar batas border.';
    const b1 = new Box(longContent, {
      title: 'Box Wrap: True',
      borderStyle: 'round',
      borderColor: selectedTheme,
      wrap: true,
      width: 40
    });

    const b2 = new Box(longContent, {
      title: 'Box Wrap: False',
      borderStyle: 'double',
      borderColor: Color.red,
      wrap: false,
      width: 40
    });

    const cols = new Columns([b1, b2], { gap: 4 });
    screen.write(cols.render(), 2, 6);
    screen.write(paint('Tekan ESC untuk kembali.', Color.dim()), 2, 20);
  } else if (mode === 'tree') {
    screen.write('Visualisasi Tree dengan Nested Box Component:', 2, 4);
    screen.write(rootDirectory.render(70), 2, 6);
    screen.write(paint('Tekan ESC untuk kembali.', Color.dim()), 2, 18);
  } else if (mode === 'spinner') {
    screen.write('Preset Spinner Baru (Dots, Line, Clock, Arrows):', 2, 4);
    if (spinnerInstance) {
      screen.write(spinnerInstance.render(), 2, 6);
    }
    screen.write(paint('Tekan ESC untuk kembali.', Color.dim()), 2, 9);
  } else if (mode === 'prompt_test') {
    screen.write('Hasil Pengujian Prompt dengan Validasi:', 2, 4);
    screen.write(promptOutput, 2, 6);
    screen.write(paint('Tekan ESC untuk kembali.', Color.dim()), 2, 12);
  } else if (mode === 'columns_wrap') {
    screen.write('Columns Auto Wrap Downwards Showcase (wrap: true):', 2, 4);

    const blocks = [
      new Box('Blok 1', { borderStyle: 'round', width: 25 }),
      new Box('Blok 2', { borderStyle: 'round', width: 25 }),
      new Box('Blok 3', { borderStyle: 'round', width: 25 }),
      new Box('Blok 4', { borderStyle: 'round', width: 25 })
    ];

    // Total width is 60, but each block has width 25 + gap.
    // They will wrap into a 2x2 grid layout!
    const grid = new Columns(blocks, { gap: 2, wrap: true });
    screen.write(grid.render(60), 2, 6);
    screen.write(paint('Tekan ESC untuk kembali.', Color.dim()), 2, 22);
  }
}

// Draw initial state
draw();

let stopListening = null;

function handleMenuSelect(index) {
  if (index === 0) {
    mode = 'progress';
    progressValue = 0;
    speedAndEtaProgress = new ProgressBar({ color: selectedTheme, showEta: true, width: 25 });
    speedAndEtaProgress.reset();
    draw();
    progressInterval = setInterval(() => {
      progressValue += 2;
      if (progressValue > 100) progressValue = 0;
      draw();
    }, 100);
  } else if (index === 1) {
    mode = 'table';
    draw();
  } else if (index === 2) {
    mode = 'box_cols';
    draw();
  } else if (index === 3) {
    mode = 'tree';
    draw();
  } else if (index === 4) {
    mode = 'spinner';
    // Cycles presets dynamically
    const presets = ['dots', 'line', 'clock', 'arrows'];
    let currentPresetIdx = 0;
    spinnerInstance = new Spinner({ text: `Preset: ${presets[currentPresetIdx]}`, preset: presets[currentPresetIdx] });
    draw();

    let cycles = 0;
    spinnerInterval = setInterval(() => {
      spinnerInstance.next();
      cycles++;
      if (cycles % 30 === 0) {
        currentPresetIdx = (currentPresetIdx + 1) % presets.length;
        const name = presets[currentPresetIdx];
        spinnerInstance = new Spinner({ text: `Preset: ${name}`, preset: name, color: selectedTheme });
      }
      draw();
    }, 80);
  } else if (index === 5) {
    stopListening();
    runPromptTest();
  } else if (index === 6) {
    mode = 'columns_wrap';
    draw();
  } else if (index === 7) {
    selectedTheme = selectedTheme === Color.cyan ? Color.magenta : Color.cyan;
    menu.activeColor = selectedTheme;
    draw();
  } else if (index === 8) {
    exitDemo();
  }
}

function startMainListener() {
  stopListening = listenInput((str, key) => {
    if (mode === 'menu') {
      // PANAH NAVIGATION
      if (key.name === 'up') {
        menu.up();
        draw();
      } else if (key.name === 'down') {
        menu.down();
        draw();
      } else if (key.name === 'return') {
        const selected = menu.getSelected();
        handleMenuSelect(selected.index);
      }

      // QUICK INDICES SELECTION (1-9)
      if (str && str >= '1' && str <= '9') {
        const num = parseInt(str) - 1;
        if (menu.selectIndex(num)) {
          draw();
          setTimeout(() => {
            handleMenuSelect(num);
          }, 150);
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
  screen.write('', 2, 4);

  try {
    // Prompt ask with custom validation logic (e.g. name length cannot be empty)
    const name = await Prompt.ask('Siapa nama Anda? (tidak boleh kosong)', {
      validate: (val) => val.trim().length > 0 ? true : 'Nama tidak boleh kosong!'
    });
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
