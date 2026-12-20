<!-- markdownlint-disable MD041 MD033 -->

# zxing-wasm

[![npm](https://img.shields.io/npm/v/zxing-wasm)](https://www.npmjs.com/package/zxing-wasm/v/latest) [![npm bundle size (scoped)](https://img.shields.io/bundlephobia/minzip/zxing-wasm)](https://www.npmjs.com/package/zxing-wasm/v/latest) [![jsDelivr hits](https://img.shields.io/jsdelivr/npm/hm/zxing-wasm?color=%23ff5627)](https://cdn.jsdelivr.net/npm/zxing-wasm@latest/) [![deploy status](https://github.com/Sec-ant/zxing-wasm/actions/workflows/deploy.yml/badge.svg)](https://github.com/Sec-ant/zxing-wasm/actions/workflows/deploy.yml) [![v1 branch](https://img.shields.io/badge/legacy-v1-9e9e9e?logo=github)](https://github.com/Sec-ant/zxing-wasm/tree/channel/v1) [![v2 branch](https://img.shields.io/badge/legacy-v2-9e9e9e?logo=github)](https://github.com/Sec-ant/zxing-wasm/tree/channel/v2)

[ZXing-C++](https://github.com/zxing-cpp/zxing-cpp) WebAssembly as an ES/CJS module with types. Read or write barcodes in various JS runtimes: Web, Node.js, Bun, and Deno.

## Supported Barcode Formats

A **symbology** is a family of barcode formats. For example, `EAN13` and `UPCA` belong to `EANUPC`. Set `formats: ["EANUPC"]` to scan the whole family or `formats: ["EAN13"]` for EAN-13 alone.

For an EAN-13 barcode, `ReadResult.format` is `"EAN13"` and `ReadResult.symbology` is `"EANUPC"`. Both fields use canonical names and can be identical (e.g. `"Code128"`).

### Linear (1D) Barcodes

<div align="center">

|     Format[^sym]     |         HRI Label          | Read | Write | GS1 |  Category  |
| :------------------: | :------------------------: | :--: | :---: | :-: | :--------: |
|   **_`Codabar`_**    |         `Codabar`          |  ✅  |  ✅   |     |            |
|    **_`Code39`_**    |         `Code 39`          |  ✅  |  ✅   |     | Industrial |
|     `Code39Std`      |     `Code 39 Standard`     |  ✅  |  ✅   |     | Industrial |
|     `Code39Ext`      |     `Code 39 Extended`     |  ✅  |  ✅   |     | Industrial |
|       `Code32`       |         `Code 32`          |  ✅  |  ✅   |     | Industrial |
|        `PZN`         |   `Pharmazentralnummer`    |  ✅  |  ✅   |     | Industrial |
|    **_`Code93`_**    |         `Code 93`          |  ✅  |  ✅   |     | Industrial |
|   **_`Code128`_**    |         `Code 128`         |  ✅  |  ✅   | ✅  | Industrial |
|     **_`ITF`_**      |           `ITF`            |  ✅  |  ✅   |     | Industrial |
|       `ITF14`        |          `ITF-14`          |  ✅  |  ✅   |     | Industrial |
|   **_`DataBar`_**    |         `DataBar`          |  ✅  |  ✅   | ✅  |   Retail   |
|    `DataBarOmni`     |       `DataBar Omni`       |  ✅  |  ✅   | ✅  |   Retail   |
|     `DataBarStk`     |     `DataBar Stacked`      |  ✅  |  ✅   | ✅  |   Retail   |
|   `DataBarStkOmni`   |   `DataBar Stacked Omni`   |  ✅  |  ✅   | ✅  |   Retail   |
|     `DataBarLtd`     |     `DataBar Limited`      |  ✅  |  ✅   | ✅  |   Retail   |
|     `DataBarExp`     |     `DataBar Expanded`     |  ✅  |  ✅   | ✅  |   Retail   |
|   `DataBarExpStk`    | `DataBar Expanded Stacked` |  ✅  |  ✅   | ✅  |   Retail   |
|    **_`EANUPC`_**    |         `EAN/UPC`          |  ✅  |  ✅   |     |   Retail   |
|       `EAN13`        |          `EAN-13`          |  ✅  |  ✅   |     |   Retail   |
|        `EAN8`        |          `EAN-8`           |  ✅  |  ✅   |     |   Retail   |
|        `EAN5`        |          `EAN-5`           |      |  ✅   |     |   Retail   |
|        `EAN2`        |          `EAN-2`           |      |  ✅   |     |   Retail   |
|        `ISBN`        |           `ISBN`           |  ✅  |  ✅   |     |   Retail   |
|        `UPCA`        |          `UPC-A`           |  ✅  |  ✅   |     |   Retail   |
|        `UPCE`        |          `UPC-E`           |  ✅  |  ✅   |     |   Retail   |
|   **_`Telepen`_**    |         `Telepen`          |  ✅  |  ✅   |     | Industrial |
|    `TelepenAlpha`    |      `Telepen Alpha`       |  ✅  |  ✅   |     | Industrial |
|   `TelepenNumeric`   |     `Telepen Numeric`      |  ✅  |  ✅   |     | Industrial |
| **_`OtherBarcode`_** |      `Other barcode`       |  ✅  |       |     |            |
|     `DXFilmEdge`     |       `DX Film Edge`       |  ✅  |  ✅   |     |            |

[^sym]: **_Bold italic_** rows name a symbology. Its variants follow in plain type.

</div>

### Matrix (2D) Barcodes

<div align="center">

|    Format[^sym]    |     HRI Label     |   Read    | Write | GS1 |
| :----------------: | :---------------: | :-------: | :---: | :-: |
|   **_`PDF417`_**   |     `PDF417`      |    ✅     |  ✅   |     |
|  `CompactPDF417`   | `Compact PDF417`  |    ✅     |  ✅   |     |
|   `MicroPDF417`    |   `MicroPDF417`   |    ✅     |  ✅   |     |
|   **_`Aztec`_**    |      `Aztec`      |    ✅     |  ✅   | ✅  |
|    `AztecCode`     |   `Aztec Code`    |    ✅     |  ✅   | ✅  |
|    `AztecRune`     |   `Aztec Rune`    |    ✅     |  ✅   |     |
|   **_`QRCode`_**   |     `QR Code`     |    ✅     |  ✅   | ✅  |
|   `QRCodeModel1`   | `QR Code Model 1` |    ✅     |       |     |
|   `QRCodeModel2`   | `QR Code Model 2` |    ✅     |  ✅   |     |
|   `MicroQRCode`    |  `Micro QR Code`  |    ✅     |  ✅   |     |
|     `RMQRCode`     |    `rMQR Code`    |    ✅     |  ✅   | ✅  |
| **_`DataMatrix`_** |   `Data Matrix`   |    ✅     |  ✅   | ✅  |
|  **_`MaxiCode`_**  |    `MaxiCode`     | ✅[^maxi] |  ✅   |     |

[^maxi]: Reading `MaxiCode` requires a pure monochrome image that contains an unrotated and unskewed symbol, along with a sufficient white border surrounding it.

</div>

### Format Names Accepted as Input

`ReaderOptions.formats` takes an array of readable formats. `WriterOptions.format` takes one writable format.

- **Canonical names** such as `"EAN13"` and `"QRCode"` are accepted by both and returned by the reader.
- **HRI labels** are human-readable format names accepted by both. For example, `formatToLabel("EAN13")` returns `"EAN-13"`.
- **Meta-formats** are reader-only filters. For example, `formats: ["AllMatrix"]` selects 2D barcodes. These filters never appear in `ReadResult.format`.

  <div align="center">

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

  </div>

- Legacy aliases: `"DataBarExpanded"` &rarr; `"DataBarExp"`, `"DataBarLimited"` &rarr; `"DataBarLtd"`, `"Linear-Codes"` &rarr; `"AllLinear"`, `"Matrix-Codes"` &rarr; `"AllMatrix"`, `"Any"` &rarr; `"All"`, `"rMQRCode"` &rarr; `"RMQRCode"`.

In TypeScript, use the exact spellings in the tables. At runtime the C++ parser also accepts case variations and ignores `-`, `_`, `/` and spaces in labels.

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

## Install

```bash
npm i zxing-wasm
```

## Documentation

<https://sec-ant.github.io/zxing-wasm/docs/>

## Demo

Demo page: https://sec-ant.github.io/zxing-wasm-demo/

Demo source: https://github.com/Sec-ant/zxing-wasm-demo

## Usage

This package exports three subpaths: `full`, `reader`, and `writer`.

### `zxing-wasm` or `zxing-wasm/full`

Both entry points support reading and writing. The full `.wasm` binary is about 1.38 MiB.

```ts
import { readBarcodes, writeBarcode } from "zxing-wasm";
```

or

```ts
import { readBarcodes, writeBarcode } from "zxing-wasm/full";
```

### `zxing-wasm/reader`

The reader-only `.wasm` binary is about 936 KiB.

```ts
import { readBarcodes } from "zxing-wasm/reader";
```

### `zxing-wasm/writer`

The writer-only `.wasm` binary is about 542 KiB.

```ts
import { writeBarcode } from "zxing-wasm/writer";
```

### IIFE Scripts

Apart from ES and CJS modules, this package also ships IIFE scripts. The registered global variable is named `ZXingWASM`, where you can access all the exported functions and variables under it.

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

[`readBarcodes`](https://sec-ant.github.io/zxing-wasm/docs/functions/full.readBarcodes.html) accepts an image [`Blob`](https://developer.mozilla.org/docs/Web/API/Blob), image [`File`](https://developer.mozilla.org/docs/Web/API/File), [`ArrayBuffer`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer), [`Uint8Array`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array), or an [`ImageData`](https://developer.mozilla.org/docs/Web/API/ImageData) as its first argument, and various options are supported in [`ReaderOptions`](https://sec-ant.github.io/zxing-wasm/docs/interfaces/full.ReaderOptions.html) as an optional second argument.

The promise resolves to an array of [`ReadResult`](https://sec-ant.github.io/zxing-wasm/docs/interfaces/full.ReadResult.html) objects, or an empty array if no barcode is found.

e.g.

```ts
import { readBarcodes, type ReaderOptions } from "zxing-wasm/reader";

const readerOptions: ReaderOptions = {
  tryHarder: true,
  formats: ["QRCode"],
  maxNumberOfSymbols: 1,
};

/**
 * Read from image file/blob
 */
const imageFile = await fetch(
  "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=Hello%20world!",
).then((resp) => resp.blob());

const imageFileReadResults = await readBarcodes(imageFile, readerOptions);

console.log(imageFileReadResults[0].text); // Hello world!
console.log(imageFileReadResults[0].format); // QRCode
console.log(imageFileReadResults[0].symbology); // QRCode

/**
 * Read from image data
 */
const imageData = await createImageBitmap(imageFile).then((imageBitmap) => {
  const { width, height } = imageBitmap;
  const context = new OffscreenCanvas(width, height).getContext(
    "2d",
  ) as OffscreenCanvasRenderingContext2D;
  context.drawImage(imageBitmap, 0, 0, width, height);
  return context.getImageData(0, 0, width, height);
});

const imageDataReadResults = await readBarcodes(imageData, readerOptions);

console.log(imageDataReadResults[0].text); // Hello world!
console.log(imageDataReadResults[0].format); // QRCode
console.log(imageDataReadResults[0].symbology); // QRCode
```

### [`writeBarcode`](https://sec-ant.github.io/zxing-wasm/docs/functions/full.writeBarcode.html)

[`writeBarcode`](https://sec-ant.github.io/zxing-wasm/docs/functions/full.writeBarcode.html) accepts a string or a [`Uint8Array`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array) and optional [`WriterOptions`](https://sec-ant.github.io/zxing-wasm/docs/interfaces/full.WriterOptions.html).

The promise resolves to a [`WriteResult`](https://sec-ant.github.io/zxing-wasm/docs/interfaces/full.WriteResult.html). If encoding fails, `image` is `null` and `error` describes the problem.

e.g.

```ts
import { writeBarcode, type WriterOptions } from "zxing-wasm/writer";

const writerOptions: WriterOptions = {
  format: "QRCode",
  scale: 3,
  // options: "ecLevel=H",    // symbology-specific options string
  // addHRT: true,            // add human readable text
  // addQuietZones: true,     // add quiet zones (default)
  // invert: false,           // invert colors
};

const writeOutput = await writeBarcode("Hello world!", writerOptions);

console.log(writeOutput.svg); // An SVG string.
console.log(writeOutput.utf8); // A multi-line string made up of " ", "▀", "▄", "█" characters.
console.log(writeOutput.image); // A PNG image blob.
console.log(writeOutput.symbol); // { data: Uint8ClampedArray, width: number, height: number }
```

## Configuring `.wasm` Serving

### Serving via Web or CDN

By default, the package loads the matching `.wasm` file from [jsDelivr](https://fastly.jsdelivr.net/npm/zxing-wasm/).

To use your own server or another CDN, call [`prepareZXingModule`](https://sec-ant.github.io/zxing-wasm/docs/functions/full.prepareZXingModule.html) from the same entry point as `readBarcodes` or `writeBarcode` before the first call. Set [`locateFile`](https://emscripten.org/docs/api_reference/module.html?highlight=locatefile#Module.locateFile) in [`overrides`](https://sec-ant.github.io/zxing-wasm/docs/interfaces/full.PrepareZXingModuleOptions.html#overrides).

e.g.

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

> [!NOTE]
>
> The default `locateFile` selects the binary for the current entry point:
>
> ```ts
> const DEFAULT_MODULE_OVERRIDES: ZXingModuleOverrides = {
>   locateFile: (path, prefix) => {
>     const match = path.match(/_(.+?)\.wasm$/);
>     if (match) {
>       return `https://fastly.jsdelivr.net/npm/zxing-wasm@${ZXING_WASM_VERSION}/dist/${match[1]}/${path}`;
>     }
>     return prefix + path;
>   },
> };
> ```
>
> Supplying `overrides` replaces the defaults. Include `locateFile` if you still need the CDN URL.

### Integrating in Non-Web Runtimes

To load a local `.wasm` file without a server, choose one of these Node.js examples. For Bun or Deno, adapt the file and URL APIs as needed.

1. **Use the [`Module.instantiateWasm`](https://emscripten.org/docs/api_reference/module.html#Module.instantiateWasm) API**

   ```ts
   import { readFileSync } from "node:fs";
   import { prepareZXingModule } from "zxing-wasm/reader";

   const wasmFileBuffer = readFileSync("/path/to/the/zxing_reader.wasm");

   prepareZXingModule({
     overrides: {
       instantiateWasm(imports, successCallback) {
         WebAssembly.instantiate(wasmFileBuffer, imports).then(({ instance }) =>
           successCallback(instance),
         );
         return {};
       },
     },
   });
   ```

2. **Use the [`Module.wasmBinary`](https://emscripten.org/docs/compiling/WebAssembly.html?highlight=wasmBinary#wasm-files-and-compilation) API**

   ```ts
   import { readFileSync } from "node:fs";
   import { prepareZXingModule } from "zxing-wasm/reader";

   prepareZXingModule({
     overrides: {
       wasmBinary: readFileSync("/path/to/the/zxing_reader.wasm")
         .buffer as ArrayBuffer,
     },
   });
   ```

3. **Use the [`Module.locateFile`](https://emscripten.org/docs/api_reference/module.html?highlight=locatefile#Module.locateFile) API with an Object URL**

   ```ts
   import { readFileSync } from "node:fs";
   import { prepareZXingModule } from "zxing-wasm/reader";

   // Create an Object URL for the .wasm file.
   const wasmFileUrl = URL.createObjectURL(
     new Blob([readFileSync("/path/to/the/zxing_reader.wasm")], {
       type: "application/wasm",
     }),
   );

   prepareZXingModule({
     overrides: {
       locateFile: (path, prefix) => {
         if (path.endsWith(".wasm")) {
           return wasmFileUrl;
         }
         return prefix + path;
       },
       // Call `URL.revokeObjectURL(wasmFileUrl)` after the ZXing module
       // is fully instantiated to free up memory.
       postRun: [
         () => {
           URL.revokeObjectURL(wasmFileUrl);
         },
       ],
     },
   });
   ```

4. **Use the [`Module.locateFile`](https://emscripten.org/docs/api_reference/module.html?highlight=locatefile#Module.locateFile) API with a Base64-encoded Data URL** _(Not recommended)_

   ```ts
   import { readFileSync } from "node:fs";
   import { prepareZXingModule } from "zxing-wasm/reader";

   const wasmBase64 = readFileSync("/path/to/the/zxing_reader.wasm").toString(
     "base64",
   );
   const wasmUrl = `data:application/wasm;base64,${wasmBase64}`;

   prepareZXingModule({
     overrides: {
       locateFile: (path, prefix) => {
         if (path.endsWith(".wasm")) {
           return wasmUrl;
         }
         return prefix + path;
       },
     },
   });
   ```

> [!NOTE]
> To use this library in a WeChat mini program <img src="https://github.com/user-attachments/assets/7d8f3337-dd9c-43ec-aab4-8d4e72d32867" width="16" height="16">, there are several things to keep in mind:
>
> 1. Import from `zxing-wasm`. Only the full build is supported.
> 2. Copy `node_modules/zxing-wasm/dist/full/zxing_full.wasm` into your project.
> 3. Before calling `readBarcodes` or `writeBarcode`, configure `WXWebAssembly` with the path to that copy:
>
>    ```typescript
>    prepareZXingModule({
>      overrides: {
>        instantiateWasm(imports, successCallback) {
>          WXWebAssembly.instantiate("path/to/zxing_full.wasm", imports).then(
>            ({ instance }) => successCallback(instance),
>          );
>          return {};
>        },
>      },
>    });
>    ```
>
> 4. The Mini Program build includes a minimal `Blob` polyfill for `writeBarcode`. Use a full polyfill if your application needs other `Blob` methods.

> [!IMPORTANT]
>
> When hosting the binary yourself, match both the package version and the entry point (`full`, `reader` or `writer`).

`ZXING_WASM_VERSION` gives the installed package version:

```ts
import { ZXING_WASM_VERSION } from "zxing-wasm";
```

The commit hash of the `zxing-cpp` submodule is exported as `ZXING_CPP_COMMIT`:

```ts
import { ZXING_CPP_COMMIT } from "zxing-wasm";
```

`ZXING_WASM_SHA256` gives the SHA-256 digest of the corresponding `.wasm` file in hexadecimal:

```ts
import { ZXING_WASM_SHA256 } from "zxing-wasm";
```

Find the binaries in `node_modules/zxing-wasm/dist/` or download them from [jsDelivr](https://cdn.jsdelivr.net/npm/zxing-wasm@latest/dist/):

- **`zxing_full.wasm`**:

  ```text
  https://cdn.jsdelivr.net/npm/zxing-wasm@<version>/dist/full/zxing_full.wasm
  ```

- **`zxing_reader.wasm`**:

  ```text
  https://cdn.jsdelivr.net/npm/zxing-wasm@<version>/dist/reader/zxing_reader.wasm
  ```

- **`zxing_writer.wasm`**:

  ```text
  https://cdn.jsdelivr.net/npm/zxing-wasm@<version>/dist/writer/zxing_writer.wasm
  ```

## Controlling `.wasm` Instantiation Timing and Caching

By default, the first call to `readBarcodes` or `writeBarcode` loads and instantiates the module. Calling `prepareZXingModule` with `overrides` alone saves the configuration without loading the module:

```ts
prepareZXingModule({
  overrides: {/* ... your desired overrides ... */},
}); // <-- returns void
```

Set [`fireImmediately`](https://sec-ant.github.io/zxing-wasm/docs/interfaces/full.PrepareZXingModuleOptions.html#fireimmediately) to `true` to start loading immediately. `prepareZXingModule` then returns a promise that resolves to the Emscripten module:

```ts
prepareZXingModule({
  overrides: {/* ... your desired overrides ... */},
  fireImmediately: true,
}); // <-- returns a promise
```

The module is reused when `overrides` match the cached settings. The default comparison is shallow. To customize it, pass [`equalityFn`](https://sec-ant.github.io/zxing-wasm/docs/interfaces/full.PrepareZXingModuleOptions.html#equalityfn):

```ts
prepareZXingModule({
  overrides: {/* ... your desired overrides ... */},
  fireImmediately: true,
  equalityFn: () => false, // <-- force re-fetch and re-instantiate
});
```

## FAQ

1. **Why are submodules required?**

   The core function of reading / writing barcodes of this library is provided by [zxing-cpp](https://github.com/zxing-cpp/zxing-cpp). It is pinned to a specific commit ID as a submodule, and can be built as `.wasm` files. Additionally, the barcode generation ability is provided by [`zint`](https://sourceforge.net/projects/zint/), which is a submodule inside [zxing-cpp](https://github.com/zxing-cpp/zxing-cpp), so it is necessary to clone the repository with `--recurse-submodules` to ensure that all required submodules are also cloned.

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

   A React toolkit for scanning barcodes directly based on this library is planned, which aims to provide easy-to-use capabilities for interacting with web cameras.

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
