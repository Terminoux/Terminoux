import { Screen, listenInput, Color, paint, ProgressBar, Table, Menu } from '../dist/index.js';

const screen = new Screen();
screen.clear();
screen.hideCursor();

const items = ['Tampilkan Progress Bar', 'Tampilkan Tabel Data', 'Ganti Warna Tema', 'Keluar'];
const menu = new Menu({ items });

let mode = 'menu'; // 'menu', 'progress', 'table'
let progressValue = 0;
let progressInterval = null;
let selectedTheme = Color.cyan;

const table = new Table({
  headers: ['ID', 'Nama Proyek', 'Status', 'Bahasa'],
  rows: [
    ['1', 'Terminox', 'Aktif', 'JavaScript'],
    ['2', 'Kopi CLI', 'Pending', 'Go'],
    ['3', 'UI Helper', 'Selesai', 'TypeScript']
  ]
});

function draw() {
  screen.clear();
  screen.write(paint('=== TERMINOX DEMO INTERAKTIF ===', Color.bold(), Color.yellow()), 2, 2);

  if (mode === 'menu') {
    screen.write(paint('Gunakan Panah Atas/Bawah dan Enter:', Color.dim()), 2, 4);
    screen.write(menu.render(), 2, 6);
  } else if (mode === 'progress') {
    const bar = new ProgressBar({ color: selectedTheme });
    screen.write('Proses Simulasi Tugas:', 2, 4);
    screen.write(bar.render(progressValue), 2, 6);
    screen.write(paint('Tekan ESC untuk kembali ke Menu Utama.', Color.dim()), 2, 8);
  } else if (mode === 'table') {
    screen.write('Daftar Proyek:', 2, 4);
    screen.write(table.render(), 2, 6);
    screen.write(paint('Tekan ESC untuk kembali.', Color.dim()), 2, 14);
  }
}

// Draw initial state
draw();

// Listen to keyboard input
const stopListening = listenInput((str, key) => {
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
        // Toggle theme color
        selectedTheme = selectedTheme === Color.cyan ? Color.magenta : Color.cyan;
        menu.activeColor = selectedTheme;
        draw();
      } else if (selected.index === 3) {
        exitDemo();
      }
    }
  } else {
    // If in table or progress mode
    if (key.name === 'escape') {
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      mode = 'menu';
      draw();
    }
  }
});

function exitDemo() {
  if (progressInterval) clearInterval(progressInterval);
  stopListening();
  screen.showCursor();
  screen.clear();
  console.log('Terima kasih telah menggunakan Terminox!');
  process.exit();
}
