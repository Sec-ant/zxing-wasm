# Loading zxing-wasm without a server

## Node.js

Use the `.wasm` file exported by the same entry point as your JavaScript functions. In Node.js with ES modules, `import.meta.resolve` locates the file in the installed package. This example loads the reader and scans a local PNG.

```ts
import { readFile } from "node:fs/promises";
import { prepareZXingModule, readBarcodes } from "zxing-wasm/reader";

const wasmURL = new URL(
  import.meta.resolve("zxing-wasm/reader/zxing_reader.wasm"),
);
const bytes = await readFile(wasmURL);
prepareZXingModule({
  overrides: { wasmBinary: new Uint8Array(bytes).buffer },
});

const results = await readBarcodes(await readFile("barcode.png"));
console.log(results.map((result) => result.text));
```

For the full build, import from `zxing-wasm` and resolve `zxing-wasm/full/zxing_full.wasm`. For the writer, use `zxing-wasm/writer` and `zxing-wasm/writer/zxing_writer.wasm`.

### Other loading options

If your runtime needs a custom loader, replace the `prepareZXingModule` call above with **one** of these alternatives. Each example uses the same `bytes` and `prepareZXingModule` as above. Check the available WebAssembly and URL APIs when adapting them for Bun or Deno.

#### Instantiate WebAssembly yourself

```ts
prepareZXingModule({
  overrides: {
    instantiateWasm(imports, successCallback) {
      WebAssembly.instantiate(bytes, imports).then(({ instance }) =>
        successCallback(instance),
      );
      return {};
    },
  },
});
```

#### Use an object URL

```ts
const url = URL.createObjectURL(
  new Blob([bytes], { type: "application/wasm" }),
);
prepareZXingModule({
  overrides: {
    locateFile: (path, prefix) =>
      path.endsWith(".wasm") ? url : prefix + path,
    postRun: [() => URL.revokeObjectURL(url)],
  },
});
```

#### Use a data URL

Base64 encoding increases the size of the binary. Prefer `wasmBinary` when you already have the bytes.

```ts
const dataURL = "data:application/wasm;base64," + bytes.toString("base64");
prepareZXingModule({
  overrides: {
    locateFile: (path, prefix) =>
      path.endsWith(".wasm") ? dataURL : prefix + path,
  },
});
```

## WeChat Mini Programs

1. Import from `zxing-wasm`. Only the full build is supported in Mini Programs.
2. Copy `node_modules/zxing-wasm/dist/full/zxing_full.wasm` into your project. Update the path below to match its location and copy the file again when you upgrade the package.
3. Configure `WXWebAssembly` before calling `readBarcodes` or `writeBarcode`.

```ts
import { prepareZXingModule } from "zxing-wasm";

prepareZXingModule({
  overrides: {
    instantiateWasm(imports, successCallback) {
      WXWebAssembly.instantiate("path/to/zxing_full.wasm", imports).then(
        ({ instance }) => successCallback(instance),
      );
      return {};
    },
  },
});
```

The Mini Program build supplies a minimal `Blob` polyfill for `writeBarcode`. If your application needs the complete `Blob` API, install a full polyfill before loading `zxing-wasm`.
