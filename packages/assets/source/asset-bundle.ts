export type ColorIndexes = Uint8Array<ArrayBuffer> | Uint16Array<ArrayBuffer> | Uint32Array<ArrayBuffer>;

export interface AssetBundle {
  readonly description: unknown;
  readonly palette: Uint32Array<ArrayBuffer>;
  readonly colorIndexes: ColorIndexes;
}
