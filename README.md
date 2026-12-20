<!-- markdownlint-disable MD041 MD033 -->

# zxing-wasm

[![npm](https://img.shields.io/npm/v/zxing-wasm)](https://www.npmjs.com/package/zxing-wasm/v/latest) [![npm bundle size (scoped)](https://img.shields.io/bundlephobia/minzip/zxing-wasm)](https://www.npmjs.com/package/zxing-wasm/v/latest) [![jsDelivr hits](https://img.shields.io/jsdelivr/npm/hm/zxing-wasm?color=%23ff5627)](https://cdn.jsdelivr.net/npm/zxing-wasm@latest/) [![deploy status](https://github.com/Sec-ant/zxing-wasm/actions/workflows/deploy.yml/badge.svg)](https://github.com/Sec-ant/zxing-wasm/actions/workflows/deploy.yml) [![v1 branch](https://img.shields.io/badge/legacy-v1-9e9e9e?logo=github)](https://github.com/Sec-ant/zxing-wasm/tree/channel/v1) [![v2 branch](https://img.shields.io/badge/legacy-v2-9e9e9e?logo=github)](https://github.com/Sec-ant/zxing-wasm/tree/channel/v2)

[ZXing-C++](https://github.com/zxing-cpp/zxing-cpp) WebAssembly as an ES/CJS module with types. Read or write barcodes in various JS runtimes: Web, Node.js, Bun, and Deno.

## Install

```bash
npm i zxing-wasm
```

[Supported formats](#supported-barcode-formats) · [Loading WebAssembly](#configuring-wasm-serving) · [Build from source](#build)

## Usage

This package exports three subpaths: `full`, `reader`, and `writer`.

### `zxing-wasm` or `zxing-wasm/full`

Use either entry point to read and write barcodes. This example generates a Micro QR Code and reads it back using its family name as a filter.

```ts
import { readBarcodes, writeBarcode } from "zxing-wasm";

const { image, error } = await writeBarcode("123", {
  format: "MicroQRCode",
  scale: 5,
});
if (!image) throw new Error(error);

const results = await readBarcodes(image, { formats: ["QRCode"] });
for (const { text, format, symbology } of results) {
  console.log(text, format, symbology); // 123 MicroQRCode QRCode
}
```

### `zxing-wasm/reader`

Use the smaller reader build if you only scan barcodes.

```ts
import { readBarcodes } from "zxing-wasm/reader";
```

### `zxing-wasm/writer`

Use the smaller writer build if you only generate barcodes.

```ts
import { writeBarcode } from "zxing-wasm/writer";
```

### IIFE Scripts

For a browser without a module loader, choose one of these scripts. Its exports are available on `ZXingWASM`.

> [!NOTE]
> Replace the `<version>` with the desired version number.

```html
<!-- full -->
<script src="https://cdn.jsdelivr.net/npm/zxing-wasm@<version>/dist/iife/full/index.js"></script>

<!-- reader -->
<script src="https://cdn.jsdelivr.net/npm/zxing-wasm@<version>/dist/iife/reader/index.js"></script>

<!-- writer -->
<script src="https://cdn.jsdelivr.net/npm/zxing-wasm@<version>/dist/iife/writer/index.js"></script>
```

### [`readBarcodes`](https://sec-ant.github.io/zxing-wasm/docs/functions/full.readBarcodes.html)

Pass an encoded image (`Blob`, `File`, `ArrayBuffer` or `Uint8Array`) or raw RGBA pixels (`ImageData`). The optional second argument takes [`ReaderOptions`](https://sec-ant.github.io/zxing-wasm/docs/interfaces/full.ReaderOptions.html). The promise resolves to an array of [`ReadResult`](https://sec-ant.github.io/zxing-wasm/docs/interfaces/full.ReadResult.html) objects. If no barcode is found, the array is empty.

```ts
import { readBarcodes } from "zxing-wasm/reader";

async function scan(image: File | ImageData) {
  const [first] = await readBarcodes(image, {
    formats: ["QRCode"],
    maxNumberOfSymbols: 1,
  });
  return first?.text;
}
```

### [`writeBarcode`](https://sec-ant.github.io/zxing-wasm/docs/functions/full.writeBarcode.html)

Pass text or a `Uint8Array` of bytes and optional [`WriterOptions`](https://sec-ant.github.io/zxing-wasm/docs/interfaces/full.WriterOptions.html). Check [`WriteResult`](https://sec-ant.github.io/zxing-wasm/docs/interfaces/full.WriteResult.html) for encoding errors before using the output.

```ts
import { writeBarcode, type WriterOptions } from "zxing-wasm/writer";

const writerOptions: WriterOptions = {
  format: "QRCode",
  scale: 3,
  // options: "ecLevel=H",    // symbology-specific options string
  // addHRT: true,            // print the encoded text where supported
  // addQuietZones: true,     // add quiet zones (default)
  // invert: false,           // invert colors
};

const writeOutput = await writeBarcode("Hello world!", writerOptions);

if (writeOutput.error) throw new Error(writeOutput.error);
console.log(writeOutput.svg); // An SVG string.
console.log(writeOutput.utf8); // A multi-line string made up of " ", "▀", "▄", "█" characters.
console.log(writeOutput.image); // A PNG image blob.
console.log(writeOutput.symbol); // { data: Uint8ClampedArray, width: number, height: number }
```

## Documentation

[API reference](https://sec-ant.github.io/zxing-wasm/docs/) · [Live demo](https://sec-ant.github.io/zxing-wasm-demo/) · [Demo source](https://github.com/Sec-ant/zxing-wasm-demo)

## Supported Barcode Formats

A **symbology** is a family of barcode formats. For example, EAN-13 and UPC-A belong to the EAN/UPC family. A scan reports both the detected format (`result.format`) and its family (`result.symbology`) using canonical names.

| `result.format` | `result.symbology` | `formatToLabel(result.format)` |
| --------------- | ------------------ | ------------------------------ |
| `EAN13`         | `EANUPC`           | `EAN-13`                       |
| `UPCA`          | `EANUPC`           | `UPC-A`                        |
| `MicroQRCode`   | `QRCode`           | `Micro QR Code`                |
| `Code128`       | `Code128`          | `Code 128`                     |

Use `format` to distinguish variants and `symbology` to group them. The two can be identical. The **HRI label** is the human-readable name of the format for display in a UI. The data encoded in the barcode is available as `result.text` or `result.bytes`.

### Format Names Accepted as Input

- **Reading:** Omit `formats` to scan all readable formats. Use `formats: ["EANUPC"]` for the whole family, `["EAN13"]` for EAN-13 alone, or `["EAN13", "MicroQRCode"]` to select formats across families.
- **Writing:** Choose one format marked **Write** below. For example, `format: "QRCode"` creates a regular QR Code. Use `format: "MicroQRCode"` for a Micro QR Code.

Both options accept canonical names (`"EAN13"`) and HRI labels (`"EAN-13"`). Use the exact spellings in TypeScript. At runtime the C++ parser also accepts case variations and ignores spaces, `-`, `_` and `/` when matching labels.

```ts
import {
  formatToLabel,
  formatToSymbology,
  symbologyToFormats,
} from "zxing-wasm";

formatToLabel("EAN13"); // "EAN-13"
formatToSymbology("EAN13"); // "EANUPC"
symbologyToFormats("QRCode"); // ["QRCode", "QRCodeModel1", "QRCodeModel2", "MicroQRCode", "RMQRCode"]
```

**Meta-formats** select groups of formats in `ReaderOptions.formats`. For example, `["AllMatrix"]` scans 2D barcodes. These selectors never appear in results and cannot be used as `WriterOptions.format`.

|   Meta-Format   |    HRI Label     |
| :-------------: | :--------------: |
|      `All`      |      `All`       |
|  `AllReadable`  |  `All Readable`  |
| `AllCreatable`  | `All Creatable`  |
|   `AllLinear`   |   `All Linear`   |
|   `AllMatrix`   |   `All Matrix`   |
|    `AllGS1`     |    `All GS1`     |
|   `AllRetail`   |   `All Retail`   |
| `AllIndustrial` | `All Industrial` |

Older input names are also supported: `"DataBarExpanded"` &rarr; `"DataBarExp"`, `"DataBarLimited"` &rarr; `"DataBarLtd"`, `"Linear-Codes"` &rarr; `"AllLinear"`, `"Matrix-Codes"` &rarr; `"AllMatrix"`, `"Any"` &rarr; `"All"`, `"rMQRCode"` &rarr; `"RMQRCode"`.

### Linear (1D) Barcodes

|      Format      |   Symbology    |         HRI Label          | Read | Write | GS1 |  Category  |
| :--------------: | :------------: | :------------------------: | :--: | :---: | :-: | :--------: |
|    `Codabar`     |   `Codabar`    |         `Codabar`          |  ✅  |  ✅   |     |            |
|     `Code39`     |    `Code39`    |         `Code 39`          |  ✅  |  ✅   |     | Industrial |
|   `Code39Std`    |    `Code39`    |     `Code 39 Standard`     |  ✅  |  ✅   |     | Industrial |
|   `Code39Ext`    |    `Code39`    |     `Code 39 Extended`     |  ✅  |  ✅   |     | Industrial |
|     `Code32`     |    `Code39`    |         `Code 32`          |  ✅  |  ✅   |     | Industrial |
|      `PZN`       |    `Code39`    |   `Pharmazentralnummer`    |  ✅  |  ✅   |     | Industrial |
|     `Code93`     |    `Code93`    |         `Code 93`          |  ✅  |  ✅   |     | Industrial |
|    `Code128`     |   `Code128`    |         `Code 128`         |  ✅  |  ✅   | ✅  | Industrial |
|      `ITF`       |     `ITF`      |           `ITF`            |  ✅  |  ✅   |     | Industrial |
|     `ITF14`      |     `ITF`      |          `ITF-14`          |  ✅  |  ✅   |     | Industrial |
|    `DataBar`     |   `DataBar`    |         `DataBar`          |  ✅  |  ✅   | ✅  |   Retail   |
|  `DataBarOmni`   |   `DataBar`    |       `DataBar Omni`       |  ✅  |  ✅   | ✅  |   Retail   |
|   `DataBarStk`   |   `DataBar`    |     `DataBar Stacked`      |  ✅  |  ✅   | ✅  |   Retail   |
| `DataBarStkOmni` |   `DataBar`    |   `DataBar Stacked Omni`   |  ✅  |  ✅   | ✅  |   Retail   |
|   `DataBarLtd`   |   `DataBar`    |     `DataBar Limited`      |  ✅  |  ✅   | ✅  |   Retail   |
|   `DataBarExp`   |   `DataBar`    |     `DataBar Expanded`     |  ✅  |  ✅   | ✅  |   Retail   |
| `DataBarExpStk`  |   `DataBar`    | `DataBar Expanded Stacked` |  ✅  |  ✅   | ✅  |   Retail   |
|     `EANUPC`     |    `EANUPC`    |         `EAN/UPC`          |  ✅  |  ✅   |     |   Retail   |
|     `EAN13`      |    `EANUPC`    |          `EAN-13`          |  ✅  |  ✅   |     |   Retail   |
|      `EAN8`      |    `EANUPC`    |          `EAN-8`           |  ✅  |  ✅   |     |   Retail   |
|      `EAN5`      |    `EANUPC`    |          `EAN-5`           |      |  ✅   |     |   Retail   |
|      `EAN2`      |    `EANUPC`    |          `EAN-2`           |      |  ✅   |     |   Retail   |
|      `ISBN`      |    `EANUPC`    |           `ISBN`           |  ✅  |  ✅   |     |   Retail   |
|      `UPCA`      |    `EANUPC`    |          `UPC-A`           |  ✅  |  ✅   |     |   Retail   |
|      `UPCE`      |    `EANUPC`    |          `UPC-E`           |  ✅  |  ✅   |     |   Retail   |
|    `Telepen`     |   `Telepen`    |         `Telepen`          |  ✅  |  ✅   |     | Industrial |
|  `TelepenAlpha`  |   `Telepen`    |      `Telepen Alpha`       |  ✅  |  ✅   |     | Industrial |
| `TelepenNumeric` |   `Telepen`    |     `Telepen Numeric`      |  ✅  |  ✅   |     | Industrial |
|  `OtherBarcode`  | `OtherBarcode` |      `Other barcode`       |  ✅  |       |     |            |
|   `DXFilmEdge`   | `OtherBarcode` |       `DX Film Edge`       |  ✅  |  ✅   |     |            |

### Matrix (2D) Barcodes

|     Format      |  Symbology   |     HRI Label     | Read | Write | GS1 |
| :-------------: | :----------: | :---------------: | :--: | :---: | :-: |
|    `PDF417`     |   `PDF417`   |     `PDF417`      |  ✅  |  ✅   |     |
| `CompactPDF417` |   `PDF417`   | `Compact PDF417`  |  ✅  |  ✅   |     |
|  `MicroPDF417`  |   `PDF417`   |   `MicroPDF417`   |  ✅  |  ✅   |     |
|     `Aztec`     |   `Aztec`    |      `Aztec`      |  ✅  |  ✅   | ✅  |
|   `AztecCode`   |   `Aztec`    |   `Aztec Code`    |  ✅  |  ✅   | ✅  |
|   `AztecRune`   |   `Aztec`    |   `Aztec Rune`    |  ✅  |  ✅   |     |
|    `QRCode`     |   `QRCode`   |     `QR Code`     |  ✅  |  ✅   | ✅  |
| `QRCodeModel1`  |   `QRCode`   | `QR Code Model 1` |  ✅  |       |     |
| `QRCodeModel2`  |   `QRCode`   | `QR Code Model 2` |  ✅  |  ✅   |     |
|  `MicroQRCode`  |   `QRCode`   |  `Micro QR Code`  |  ✅  |  ✅   |     |
|   `RMQRCode`    |   `QRCode`   |    `rMQR Code`    |  ✅  |  ✅   | ✅  |
|  `DataMatrix`   | `DataMatrix` |   `Data Matrix`   |  ✅  |  ✅   | ✅  |
|   `MaxiCode`    |  `MaxiCode`  |    `MaxiCode`     |  ✅  |  ✅   |     |

Reading `MaxiCode` requires a pure monochrome image that contains an unrotated and unskewed symbol, along with a sufficient white border surrounding it.

## Configuring `.wasm` Serving

### Serving via Web or CDN

By default the package fetches the matching `.wasm` binary from jsDelivr. To serve it yourself, call [`prepareZXingModule`](https://sec-ant.github.io/zxing-wasm/docs/functions/full.prepareZXingModule.html) from the same entry point you use to read or write barcodes. Set [`locateFile`](https://emscripten.org/docs/api_reference/module.html#Module.locateFile) before the first call. Supplying `overrides` replaces the default settings, including the jsDelivr URL.

```ts
import {
  prepareZXingModule,
  writeBarcode,
  ZXING_WASM_VERSION,
} from "zxing-wasm";

// Override the locateFile function
prepareZXingModule({
  overrides: {
    locateFile: (path, prefix) => {
      if (path.endsWith(".wasm")) {
        return `https://unpkg.com/zxing-wasm@${ZXING_WASM_VERSION}/dist/full/${path}`;
      }
      return prefix + path;
    },
  },
});

// Call read or write functions afterward
const writeOutput = await writeBarcode("Hello world!");
```

### Integrating in Non-Web Runtimes

- [Node.js examples](https://github.com/Sec-ant/zxing-wasm/blob/main/RUNTIMES.md#nodejs) load the binary from the installed package without a server.
- [WeChat Mini Programs](https://github.com/Sec-ant/zxing-wasm/blob/main/RUNTIMES.md#wechat-mini-programs) use the full build with `WXWebAssembly`.

### Choosing the right binary

Match both the package version and the entry point. Each entry point exports `ZXING_WASM_VERSION` (package version), `ZXING_CPP_COMMIT` (upstream commit) and `ZXING_WASM_SHA256` (hex digest of its binary).

| Import                            | File in `node_modules/zxing-wasm/` |
| --------------------------------- | ---------------------------------- |
| `zxing-wasm` or `zxing-wasm/full` | `dist/full/zxing_full.wasm`        |
| `zxing-wasm/reader`               | `dist/reader/zxing_reader.wasm`    |
| `zxing-wasm/writer`               | `dist/writer/zxing_writer.wasm`    |

For a CDN URL, append the file path to `https://cdn.jsdelivr.net/npm/zxing-wasm@<version>/`.

## Controlling `.wasm` Instantiation Timing and Caching

By default, the `.wasm` binary will not be fetched and instantiated until a `readBarcodes` or `writeBarcode` function is called. This behavior avoids unnecessary network requests and instantiation overhead if you decide to override the default `.wasm` serving path or other settings before using the library. Calling `prepareZXingModule` with `overrides` alone does not change this default behavior:

```ts
prepareZXingModule({
  overrides: {/* ... your desired overrides ... */},
}); // <-- returns void
```

However, if you want to explicitly trigger the download and instantiation of the `.wasm` binary, you can set the [`fireImmediately`](https://sec-ant.github.io/zxing-wasm/docs/interfaces/full.PrepareZXingModuleOptions.html#fireimmediately) option to `true`. Doing so also causes `prepareZXingModule` to return a `Promise` that resolves to the underlying Emscripten module. This allows you to `await` the instantiation process:

```ts
prepareZXingModule({
  overrides: {/* ... your desired overrides ... */},
  fireImmediately: true,
}); // <-- returns a promise
```

Because different `overrides` settings can influence how this library locates and instantiates the `.wasm` binary, the library performs an equality check on `overrides` to determine if the `.wasm` binary should be re-fetched and re-instantiated. By default, it is determined by a shallow comparison of the `overrides` object. If you prefer a different method of comparison, you can supply a custom [`equalityFn`](https://sec-ant.github.io/zxing-wasm/docs/interfaces/full.PrepareZXingModuleOptions.html#equalityfn):

```ts
prepareZXingModule({
  overrides: {/* ... your desired overrides ... */},
  fireImmediately: true,
  equalityFn: () => false, // <-- force re-fetch and re-instantiate
});
```

## Build

Install [pnpm](https://pnpm.io/installation), [CMake](https://cmake.org/download/),
and [Emscripten](https://emscripten.org/docs/getting_started/downloads.html).
With Homebrew, install the build tools using `brew install cmake emscripten`.

```bash
git clone --recurse-submodules https://github.com/Sec-ant/zxing-wasm
cd zxing-wasm
pnpm i --frozen-lockfile
pnpm build:wasm
pnpm build
```

## FAQ

1. **Why are submodules required?**

   The WebAssembly build uses a pinned revision of [ZXing-C++](https://github.com/zxing-cpp/zxing-cpp) and its nested [Zint](https://sourceforge.net/projects/zint/) submodule for barcode generation. Cloning with `--recurse-submodules` fetches both.

2. **I forgot to clone the repository with `--recurse-submodules`, how should I install the submodules without deleting this repo and cloning it again?**

   In the root of the repo, run:

   ```bash
   git submodule update --init --recursive
   ```

3. **Are there any higher level libraries that can be used to simplify the usage of this library?**
   - [barcode-detector](https://github.com/Sec-ant/barcode-detector): A [Barcode Detection API](https://wicg.github.io/shape-detection-api/#barcode-detection-api) polyfill / ponyfill that uses this library under the hood.
   - [vue-qrcode-reader](https://github.com/gruhn/vue-qrcode-reader): A set of Vue.js components for detecting QR codes and various other barcode formats right in the browser which uses [barcode-detector](https://github.com/Sec-ant/barcode-detector) under the hood.
   - [@yudiel/react-qr-scanner](https://github.com/yudielcurbelo/react-qr-scanner): A library to scan QR Codes in react which uses [barcode-detector](https://github.com/Sec-ant/barcode-detector) under the hood.
   - [svelte-qrcode-reader](https://github.com/ollema/svelte-qrcode-reader): A set of Svelte 5 components for detecting and decoding QR-codes which uses [barcode-detector](https://github.com/Sec-ant/barcode-detector) under the hood.

4. **One of the input types of `readBarcodes` is `ImageData`, which is a `DOM` type. How can I use it in Node.js or other runtimes?**

   The types are duck-typed, so you can use it in Node.js or other runtimes by providing a `DOM`-compatible `ImageData` object in the following shape, where the image data should be in [RGBA format](https://developer.mozilla.org/en-US/docs/Web/API/ImageData/data):

   ```ts
   interface ImageData {
     data: Uint8ClampedArray;
     width: number;
     height: number;
   }
   ```

## Licenses

This project contains code from multiple sources, each with its own license:

- [zxing-cpp](https://github.com/zxing-cpp/zxing-cpp): [Apache License 2.0](https://github.com/zxing-cpp/zxing-cpp/blob/master/LICENSE)
- [src/cpp/ZXingWasm.cpp](https://github.com/Sec-ant/zxing-wasm/blob/main/src/cpp/ZXingWasm.cpp): [Apache License 2.0](https://github.com/Sec-ant/zxing-wasm/blob/main/src/cpp/LICENSE)
- [zint](https://sourceforge.net/projects/zint/): [BSD 3-Clause License](https://sourceforge.net/p/zint/code/ci/master/tree/LICENSE)
- zxing-wasm specific code: [MIT License](https://github.com/Sec-ant/zxing-wasm/blob/main/LICENSE)
