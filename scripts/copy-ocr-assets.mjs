#!/usr/bin/env node
// Copies the OCR engine (tesseract.js worker, LSTM WebAssembly cores, English model) into public/ocr so the
// site serves it itself instead of loading it from a public CDN. Runs before `npm run dev` and `npm run build`.
// public/ocr is git-ignored: the files come from node_modules (tesseract.js, tesseract.js-core, @tesseract.js-data/eng).
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const nm = (...p) => path.join(root, 'node_modules', ...p);
const out = path.join(root, 'public', 'ocr');
const files = [
  [nm('tesseract.js', 'dist', 'worker.min.js'), 'worker.min.js'],
  // createWorker('eng', 1) uses the LSTM engine only; the browser picks one of these by CPU features
  ...['', 'simd-', 'relaxedsimd-'].map((v) => [nm('tesseract.js-core', `tesseract-core-${v}lstm.wasm.js`), `core/tesseract-core-${v}lstm.wasm.js`]),
  [nm('@tesseract.js-data', 'eng', '4.0.0_best_int', 'eng.traineddata.gz'), 'lang/eng.traineddata.gz'],
];
let bytes = 0;
for (const [from, to] of files) {
  if (!fs.existsSync(from)) {
    console.error(`[ocr-assets] missing ${path.relative(root, from)} — run npm install`);
    process.exit(1);
  }
  const dest = path.join(out, to);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const st = fs.statSync(from);
  if (!fs.existsSync(dest) || fs.statSync(dest).size !== st.size) fs.copyFileSync(from, dest);
  bytes += st.size;
}
console.log(`[ocr-assets] public/ocr ready (${files.length} files, ${(bytes / 1e6).toFixed(1)} MB)`);
