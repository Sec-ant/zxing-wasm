/// <reference types="emscripten" preserve="true" />

import {
  defaultReaderOptions,
  defaultWriterOptions,
  type ReaderOptions,
  type ReadResult,
  readerOptionsToZXingReaderOptions,
  type WriterOptions,
  writerOptionsToZXingWriterOptions,
  type ZXingReaderOptions,
  type ZXingReadResult,
  type ZXingVector,
  type ZXingWriteResult,
  type ZXingWriterOptions,
  zxingReadResultToReadResult,
  zxingWriteResultToWriteResult,
} from "./bindings/index.js";
import { rgbaToGrayscale } from "./grayscale.js";

export type ZXingModuleType = "reader" | "writer" | "full";

/**
 * @internal
 */
export interface ZXingReaderModule extends EmscriptenModule {
  readBarcodesFromImage(
    bufferPtr: number,
    bufferLength: number,
    zxingReaderOptions: ZXingReaderOptions,
  ): ZXingVector<ZXingReadResult>;

  readBarcodesFromPixmap(
    bufferPtr: number,
    imgWidth: number,
    imgHeight: number,
    zxingReaderOptions: ZXingReaderOptions,
  ): ZXingVector<ZXingReadResult>;
}

/**
 * @internal
 */
export interface ZXingWriterModule extends EmscriptenModule {
  writeBarcodeFromText(
    text: string,
    zxingWriterOptions: ZXingWriterOptions,
  ): ZXingWriteResult;

  writeBarcodeFromBytes(
    bufferPtr: number,
    bufferLength: number,
    zxingWriterOptions: ZXingWriterOptions,
  ): ZXingWriteResult;
}

/**
 * @internal
 */
export interface ZXingFullModule extends ZXingReaderModule, ZXingWriterModule {}

export type ZXingReaderModuleFactory =
  EmscriptenModuleFactory<ZXingReaderModule>;

export type ZXingWriterModuleFactory =
  EmscriptenModuleFactory<ZXingWriterModule>;

export type ZXingFullModuleFactory = EmscriptenModuleFactory<ZXingFullModule>;

interface TypeModuleMap {
  reader: [ZXingReaderModule, ZXingReaderModuleFactory];
  writer: [ZXingWriterModule, ZXingWriterModuleFactory];
  full: [ZXingFullModule, ZXingFullModuleFactory];
}

export type ZXingModule<T extends ZXingModuleType = ZXingModuleType> =
  TypeModuleMap[T][0];

export type ZXingModuleFactory<T extends ZXingModuleType = ZXingModuleType> =
  TypeModuleMap[T][1];

export type ZXingModuleOverrides = Partial<EmscriptenModule>;

export const ZXING_WASM_VERSION = NPM_PACKAGE_VERSION;

export const ZXING_CPP_COMMIT = SUBMODULE_COMMIT;

const DEFAULT_MODULE_OVERRIDES: ZXingModuleOverrides =
  import.meta.env.MODE === "miniprogram"
    ? {
        instantiateWasm() {
          throw Error(
            `To use zxing-wasm in a WeChat Mini Program, you must provide a custom "instantiateWasm" function, e.g.:

prepareZXingModule({
  overrides: {
    instantiateWasm(imports, successCallback) {
      WXWebAssembly.instantiate("path/to/zxing_full.wasm", imports).then(({ instance }) =>
        successCallback(instance),
      );
      return {};
    },
  }
});

Learn more:
- https://developers.weixin.qq.com/miniprogram/dev/framework/performance/wasm.html
- https://emscripten.org/docs/api_reference/module.html#Module.instantiateWasm
- https://github.com/Sec-ant/zxing-wasm#integrating-in-non-web-runtimes
`,
          );
        },
      }
    : import.meta.env.PROD
      ? {
          locateFile: (path, prefix) => {
            const match = path.match(/_(.+?)\.wasm$/);
            if (match) {
              return `https://fastly.jsdelivr.net/npm/zxing-wasm@${NPM_PACKAGE_VERSION}/dist/${match[1]}/${path}`;
            }
            return prefix + path;
          },
        }
      : {
          locateFile: (path, prefix) => {
            const match = path.match(/_(.+?)\.wasm$/);
            if (match) {
              return `/src/${match[1]}/${path}`;
            }
            return prefix + path;
          },
        };

type CachedValue<T extends ZXingModuleType = ZXingModuleType> =
  | [ZXingModuleOverrides]
  | [ZXingModuleOverrides, Promise<ZXingModule<T>>];

const __CACHE__ = new WeakMap<ZXingModuleFactory, CachedValue>();

export interface PrepareZXingModuleOptions {
  /**
   * The Emscripten module overrides to be passed to the factory function.
   * The `locateFile` function is overridden by default to load the WASM file from the jsDelivr CDN.
   */
  overrides?: ZXingModuleOverrides;
  /**
   * A function to compare the cached overrides with the input overrides.
   * So that the module promise can be reused if the overrides are the same.
   * Defaults to a shallow equality function.
   */
  equalityFn?: (
    cachedOverrides: ZXingModuleOverrides,
    overrides: ZXingModuleOverrides,
  ) => boolean;
  /**
   * Whether to instantiate the module immediately.
   * If `true`, the module is eagerly instantiated and a promise of the module is returned.
   * If `false`, only the overrides are updated and module instantiation is deferred
   * to the first read/write operation.
   *
   * @default false
   */
  fireImmediately?: boolean;
}

/**
 * Performs a shallow equality comparison between two objects.
 *
 * @param a - First object to compare
 * @param b - Second object to compare
 * @returns `true` if objects are shallowly equal, `false` otherwise
 *
 * @remarks
 * Objects are considered shallowly equal if:
 * - They are the same reference (using Object.is)
 * - They have the same number of keys
 * - All keys in `a` exist in `b` with strictly equal values (===)
 *
 * Note: This comparison only checks the first level of properties.
 * Nested objects or arrays are compared by reference, not by value.
 *
 * @example
 * ```ts
 * shallow({ a: 1, b: 2 }, { a: 1, b: 2 }) // returns true
 * shallow({ a: 1 }, { a: 1, b: 2 }) // returns false
 * shallow({ a: {x: 1} }, { a: {x: 1} }) // returns false (different object references)
 * ```
 */
export function shallow<T extends Record<string, unknown>>(a: T, b: T) {
  return (
    Object.is(a, b) ||
    (Object.keys(a).length === Object.keys(b).length &&
      Object.keys(a).every(
        (key) =>
          // biome-ignore lint/suspicious/noPrototypeBuiltins: Safari 13 compatibility.
          Object.prototype.hasOwnProperty.call(b, key) &&
          a[key as keyof T] === b[key as keyof T],
      ))
  );
}

export function prepareZXingModuleWithFactory<T extends ZXingModuleType>(
  zxingModuleFactory: ZXingModuleFactory<T>,
  options?: PrepareZXingModuleOptions & { fireImmediately?: false },
): void;

export function prepareZXingModuleWithFactory<T extends ZXingModuleType>(
  zxingModuleFactory: ZXingModuleFactory<T>,
  options: PrepareZXingModuleOptions & { fireImmediately: true },
): Promise<ZXingModule<T>>;

export function prepareZXingModuleWithFactory<T extends ZXingModuleType>(
  zxingModuleFactory: ZXingModuleFactory<T>,
  options?: PrepareZXingModuleOptions,
): void | Promise<ZXingModule<T>>;

/**
 * Prepares and caches a ZXing module instance with the specified factory and options.
 *
 * @param zxingModuleFactory - Factory function to create the ZXing module
 * @param options - Configuration options for module preparation
 * @param options.overrides - Custom overrides for module initialization
 * @param options.equalityFn - Function to compare override equality (defaults to shallow comparison)
 * @param options.fireImmediately - Whether to instantiate the module immediately (defaults to false)
 * @returns Promise of the ZXing module instance if fireImmediately is true, otherwise void
 *
 * @remarks
 * This function implements a caching mechanism for ZXing module instances. It stores
 * both the module overrides and the instantiated module promise in a global cache.
 */
export function prepareZXingModuleWithFactory<T extends ZXingModuleType>(
  zxingModuleFactory: ZXingModuleFactory<T>,
  {
    overrides,
    equalityFn = shallow,
    fireImmediately = false,
  }: PrepareZXingModuleOptions = {},
) {
  // look up the cached overrides and module promise
  const [cachedOverrides, cachedPromise] = (__CACHE__.get(zxingModuleFactory) as
    | CachedValue<T>
    | undefined) ?? [DEFAULT_MODULE_OVERRIDES];

  // resolve the input overrides
  const resolvedOverrides = overrides ?? cachedOverrides;

  let cacheHit: boolean | undefined;

  // if the module is to be instantiated immediately
  if (fireImmediately) {
    // if cache is hit and a cached promise is available,
    // return the cached promise directly
    if (
      cachedPromise &&
      (cacheHit = equalityFn(cachedOverrides, resolvedOverrides))
    ) {
      return cachedPromise;
    }
    // otherwise, instantiate the module
    const modulePromise = zxingModuleFactory({
      ...resolvedOverrides,
    }) as Promise<ZXingModule<T>>;
    // cache the overrides and the promise
    __CACHE__.set(zxingModuleFactory, [resolvedOverrides, modulePromise]);
    // drop a failed instantiation but keep the overrides, so that the next call
    // tries again instead of failing until the cache is purged
    modulePromise.catch(() => {
      if (__CACHE__.get(zxingModuleFactory)?.[1] === modulePromise) {
        __CACHE__.set(zxingModuleFactory, [resolvedOverrides]);
      }
    });
    // and return the promise
    return modulePromise;
  }

  // otherwise only update the cache if the overrides have changed
  if (!(cacheHit ?? equalityFn(cachedOverrides, resolvedOverrides))) {
    __CACHE__.set(zxingModuleFactory, [resolvedOverrides]);
  }
}

/**
 * Removes a ZXing module instance from the internal cache.
 *
 * @param zxingModuleFactory - The factory function used to create the ZXing module instance
 *
 * @remarks
 * This function is used to clean up cached ZXing module instances when they are no longer needed.
 */
export function purgeZXingModuleWithFactory<T extends ZXingModuleType>(
  zxingModuleFactory: ZXingModuleFactory<T>,
) {
  __CACHE__.delete(zxingModuleFactory);
}

/**
 * Reads barcodes from an image using a ZXing module factory.
 *
 * @param zxingModuleFactory - Factory function to create a ZXing module instance
 * @param input - Source image data as a Blob, ArrayBuffer, Uint8Array, or ImageData
 * @param readerOptions - Optional configuration options for barcode reading (defaults to defaultReaderOptions)
 * @returns An array of ReadResult objects containing decoded barcode information
 *
 * @remarks
 * The function manages memory allocation and deallocation for the ZXing module
 * and deletes C++ result vectors after processing.
 */
export async function readBarcodesWithFactory<T extends "reader" | "full">(
  zxingModuleFactory: ZXingModuleFactory<T>,
  input: Blob | ArrayBuffer | Uint8Array | ImageData,
  readerOptions: ReaderOptions = defaultReaderOptions,
) {
  const requiredReaderOptions: Required<ReaderOptions> = {
    ...defaultReaderOptions,
    ...readerOptions,
  };
  const zxingModule = await prepareZXingModuleWithFactory(zxingModuleFactory, {
    fireImmediately: true,
  });
  let zxingReadResultVector: ZXingVector<ZXingReadResult>;
  const zxingReaderOptions = readerOptionsToZXingReaderOptions(
    requiredReaderOptions,
  );

  if ("width" in input && "height" in input && "data" in input) {
    const { width, height } = input;
    // Preserve heap-backed input if allocating the destination grows memory.
    const data =
      input.data.buffer === zxingModule.HEAPU8.buffer
        ? input.data.slice()
        : input.data;
    const lumSize = data.byteLength / 4;
    const bufferPtr = zxingModule._malloc(lumSize);
    if (!bufferPtr) {
      throw new Error(`Failed to allocate ${lumSize} bytes in WASM memory`);
    }
    try {
      // Obtain the view after allocation, which may replace HEAPU8.
      rgbaToGrayscale(
        data,
        zxingModule.HEAPU8.subarray(bufferPtr, bufferPtr + lumSize),
      );
      zxingReadResultVector = zxingModule.readBarcodesFromPixmap(
        bufferPtr,
        width,
        height,
        zxingReaderOptions,
      );
    } finally {
      zxingModule._free(bufferPtr);
    }
  } else {
    let buffer: Uint8Array;
    if ("buffer" in input) {
      buffer = input;
    } else if ("byteLength" in input) {
      buffer = new Uint8Array(input);
    } else if ("size" in input) {
      const bytes =
        typeof input.arrayBuffer === "function"
          ? await input.arrayBuffer()
          : await new Promise<ArrayBuffer>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as ArrayBuffer);
              reader.onerror = () => reject(reader.error);
              reader.onabort = () =>
                reject(new DOMException("File reading aborted", "AbortError"));
              reader.readAsArrayBuffer(input);
            });
      buffer = new Uint8Array(bytes);
    } else {
      throw new TypeError("Invalid input type");
    }
    const bufferPtr = zxingModule._malloc(buffer.byteLength);
    if (!bufferPtr) {
      throw new Error(
        `Failed to allocate ${buffer.byteLength} bytes in WASM memory`,
      );
    }
    try {
      zxingModule.HEAPU8.set(buffer, bufferPtr);
      zxingReadResultVector = zxingModule.readBarcodesFromImage(
        bufferPtr,
        buffer.byteLength,
        zxingReaderOptions,
      );
    } finally {
      zxingModule._free(bufferPtr);
    }
  }
  try {
    const readResults: ReadResult[] = [];
    const count = zxingReadResultVector.size();
    for (let i = 0; i < count; ++i) {
      readResults.push(
        zxingReadResultToReadResult(zxingReadResultVector.get(i)!),
      );
    }
    return readResults;
  } finally {
    zxingReadResultVector.delete();
  }
}

/**
 * Generates a barcode image using a ZXing module factory with support for text and binary input.
 *
 * @param zxingModuleFactory - The factory function that creates a ZXing module instance
 * @param input - The data to encode in the barcode, either as a string or Uint8Array
 * @param writerOptions - Optional configuration options for barcode generation
 * @returns A promise that resolves to the barcode write result
 *
 * @remarks
 * The function handles memory management automatically when processing binary input,
 * ensuring proper allocation and deallocation of memory in the ZXing module.
 */
export async function writeBarcodeWithFactory<T extends "writer" | "full">(
  zxingModuleFactory: ZXingModuleFactory<T>,
  input: string | Uint8Array,
  writerOptions: WriterOptions = defaultWriterOptions,
) {
  const zxingWriterOptions = writerOptionsToZXingWriterOptions(writerOptions);
  const zxingModule = await prepareZXingModuleWithFactory(zxingModuleFactory, {
    fireImmediately: true,
  });
  if (typeof input === "string") {
    return zxingWriteResultToWriteResult(
      zxingModule.writeBarcodeFromText(input, zxingWriterOptions),
    );
  }
  const { byteLength } = input;
  const bufferPtr = zxingModule._malloc(byteLength);
  if (!bufferPtr) {
    throw new Error(`Failed to allocate ${byteLength} bytes in WASM memory`);
  }
  try {
    zxingModule.HEAPU8.set(input, bufferPtr);
    const zxingWriteResult = zxingModule.writeBarcodeFromBytes(
      bufferPtr,
      byteLength,
      zxingWriterOptions,
    );
    return zxingWriteResultToWriteResult(zxingWriteResult);
  } finally {
    zxingModule._free(bufferPtr);
  }
}

if (import.meta.env.MODE === "miniprogram") {
  /* A bare minimum Blob polyfill */
  globalThis.Blob ??= class {
    #blobParts;
    #options;
    #zeroUint8Array = new Uint8Array();
    constructor(blobParts?: BlobPart[], options?: BlobPropertyBag) {
      console.error(
        "For the sake of robustness, a properly implemented Blob polyfill is required.",
      );
      this.#blobParts = blobParts as Uint8Array[];
      this.#options = options;
    }
    get size() {
      return this.#blobParts?.[0]?.byteLength ?? 0;
    }
    get type() {
      return this.#options?.type ?? "";
    }
    async arrayBuffer() {
      return (
        (this.#blobParts?.[0]?.buffer as ArrayBuffer) ??
        this.#zeroUint8Array.buffer
      );
    }
    async bytes() {
      return this.#blobParts?.[0] ?? this.#zeroUint8Array;
    }
    slice(): ReturnType<Blob["slice"]> {
      throw new Error("Not implemented");
    }
    stream(): ReturnType<Blob["stream"]> {
      throw new Error("Not implemented");
    }
    text(): ReturnType<Blob["text"]> {
      throw new Error("Not implemented");
    }
    get [Symbol.toStringTag]() {
      return "Blob";
    }
  } as typeof Blob;
}
