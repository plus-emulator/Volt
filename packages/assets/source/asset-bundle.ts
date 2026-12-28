export interface PixelSheet {
  readonly width: number;
  readonly colorIndexes: Uint8Array | Uint16Array | Uint32Array;
  readonly palette: Uint32Array;
}

export interface AssetBundle {
  readonly description: unknown;
  readonly sheet: PixelSheet | undefined;
}
