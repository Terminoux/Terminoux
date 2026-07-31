import assert from 'assert';
import { Color, paint, ProgressBar, Table, Menu } from '../dist/index.js';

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

console.log('Semua pengujian unit berhasil lolos!');
