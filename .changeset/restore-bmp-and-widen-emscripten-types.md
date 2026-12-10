---
"zxing-wasm": patch
---

Update ZXing-C++ to v3.2.2, including PDF417 and QR Code decoding fixes. Restore decoding of top-down BMP images using the upstream stb dependency pin. Support `@types/emscripten` 1.39.11 and later so consumers can share their existing compatible types, including when automatic peer installation is disabled.
