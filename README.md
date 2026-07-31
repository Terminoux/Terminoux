# Terminox

Library Node.js ringan dan interaktif untuk membangun Terminal User Interface (TUI) yang indah menggunakan komponen siap pakai.

## Fitur

- **Modern & Ringan**: Ditulis menggunakan ESM (ES Modules) tanpa dependensi eksternal.
- **Komponen Siap Pakai**:
  - `ProgressBar`: Indikator proses visual yang mudah dikustomisasi.
  - `Table`: Generator tabel data otomatis menyesuaikan lebar kolom.
  - `Menu`: Pilihan navigasi interaktif menggunakan input keyboard.
- **Helper ANSI & Warna**: Styling teks terminal dengan mudah (`paint`).

## Instalasi

```bash
npm install
```

## Penggunaan Singkat

### Menu Interaktif

```javascript
import { Menu, listenInput, Screen } from 'terminox';

const screen = new Screen();
const menu = new Menu({ items: ['Mulai', 'Pengaturan', 'Keluar'] });

screen.clear();
console.log(menu.render());

listenInput((str, key) => {
  if (key.name === 'up') {
    menu.up();
    screen.clear();
    console.log(menu.render());
  } else if (key.name === 'down') {
    menu.down();
    screen.clear();
    console.log(menu.render());
  }
});
```

### ProgressBar

```javascript
import { ProgressBar } from 'terminox';

const progress = new ProgressBar({ width: 20 });
console.log(progress.render(75, 100)); // ██████████████░░░░░ 75%
```

### Table

```javascript
import { Table } from 'terminox';

const table = new Table({
  headers: ['ID', 'Nama'],
  rows: [['1', 'Terminox']]
});
console.log(table.render());
```

## Demo Interaktif

Jalankan perintah berikut untuk melihat demo interaktif:

```bash
npm run demo
```
