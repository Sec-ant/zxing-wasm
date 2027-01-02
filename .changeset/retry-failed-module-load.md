---
"zxing-wasm": patch
---

Try again after a failed module load. `prepareZXingModule` kept the rejected promise in its cache, so one failed `.wasm` download made every later `readBarcodes` and `writeBarcode` call fail until `purgeZXingModule` was called.
