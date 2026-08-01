import assert from 'assert';
import { Color, paint, ProgressBar, Table, Menu, Box } from '../dist/index.js';

console.log('Menjalankan pengujian unit Terminox...');

// 1. Uji Ansi Paint
const redText = paint('merah', Color.red);
assert.ok(redText.includes('31m'), 'Warna merah harus memiliki escape code 31m');
console.log('✔ Paint ANSI sukses');

// 2. Uji ProgressBar
const bar = new ProgressBar({ width: 10 });
const renderedBar = bar.render(50, 100);
assert.ok(renderedBar.includes('50%'), 'ProgressBar harus menampilkan teks 50%');
console.log('✔ ProgressBar sukses');

// 3. Uji Table
const table = new Table({
  headers: ['A', 'B'],
  rows: [['1', '2']]
});
const renderedTable = table.render();
assert.ok(renderedTable.includes('A'), 'Tabel harus merender header A');
assert.ok(renderedTable.includes('1'), 'Tabel harus merender baris data 1');
console.log('✔ Table sukses');

// 4. Uji Menu
const menu = new Menu({ items: ['Opsi 1', 'Opsi 2'] });
assert.strictEqual(menu.getSelected().index, 0, 'Default index harus 0');
menu.down();
assert.strictEqual(menu.getSelected().index, 1, 'Index setelah down() harus 1');
menu.up();
assert.strictEqual(menu.getSelected().index, 0, 'Index setelah up() harus 0');
console.log('✔ Menu sukses');

// 5. Uji Box
const box = new Box('Halo Dunia', { title: 'Test Box', borderStyle: 'round' });
const renderedBox = box.render();
assert.ok(renderedBox.includes('Halo Dunia'), 'Box harus berisi teks Halo Dunia');
assert.ok(renderedBox.includes('Test Box'), 'Box harus berisi judul Test Box');
console.log('✔ Box sukses');

// 6. Uji Columns
import { Columns } from '../dist/index.js';
const col1 = new Box('Kolom Kiri');
const col2 = new Box('Kolom Kanan');
const columns = new Columns([col1, col2], { gap: 4 });
const renderedCols = columns.render();
assert.ok(renderedCols.includes('Kolom Kiri'), 'Columns harus merender Kolom Kiri');
assert.ok(renderedCols.includes('Kolom Kanan'), 'Columns harus merender Kolom Kanan');
console.log('✔ Columns sukses');

// 7. Uji Spinner
import { Spinner } from '../dist/index.js';
const spinner = new Spinner({ text: 'Sedang memuat' });
const renderedSpinner = spinner.render();
assert.ok(renderedSpinner.includes('Sedang memuat'), 'Spinner harus menampilkan teks Sedang memuat');
console.log('✔ Spinner sukses');

// 8. Uji Tree
import { Tree } from '../dist/index.js';
const root = new Tree('Root');
const child1 = root.add('Child 1');
child1.add('Grandchild 1.1');
root.add('Child 2');
const renderedTree = root.render();
assert.ok(renderedTree.includes('Root'), 'Tree harus merender Root');
assert.ok(renderedTree.includes('Child 1'), 'Tree harus merender Child 1');
assert.ok(renderedTree.includes('Grandchild 1.1'), 'Tree harus merender Grandchild');
console.log('✔ Tree sukses');

// 9. Uji Prompt
import { Prompt } from '../dist/index.js';
assert.strictEqual(typeof Prompt.ask, 'function', 'Prompt.ask harus bertipe function');
assert.strictEqual(typeof Prompt.confirm, 'function', 'Prompt.confirm harus bertipe function');
assert.strictEqual(typeof Prompt.secret, 'function', 'Prompt.secret harus bertipe function');
console.log('✔ Prompt sukses');

// 10. Uji wordWrap
import { wordWrap, stripAnsi, paint, Color } from '../dist/index.js';

// Plain text wrapping
const wrap1 = wordWrap('Halo Dunia Yang Indah', 10);
assert.strictEqual(wrap1, 'Halo Dunia\nYang Indah', 'Harus memotong teks pada spasi');

// Wrap with ANSI escape sequence
const coloredText = `Halo ${paint('Dunia', Color.red)} Yang Indah`;
const wrap2 = wordWrap(coloredText, 10);
assert.ok(stripAnsi(wrap2) === 'Halo Dunia\nYang Indah', 'Panjang terbungkus stripAnsi harus sama');
assert.ok(wrap2.includes('\x1b[31mDunia'), 'Warna merah pada "Dunia" harus tetap ada');
assert.ok(wrap2.endsWith('\x1b[0m'), 'Baris terakhir harus ditutup reset style');

// Force-split word
const wrap3 = wordWrap('Supercalifragilistic', 10);
assert.strictEqual(wrap3, 'Supercalif\nragilistic', 'Harus memaksa potong kata jika melebihi batas');

console.log('✔ wordWrap sukses');

console.log('Semua pengujian unit berhasil lolos!');
