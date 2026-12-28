export interface PixelSheet {
  readonly width: number;
  readonly height: number;
  readonly pixels: Uint8Array;
}

export interface AssetBundle {
  readonly description: unknown;
  readonly sheet: PixelSheet | undefined;
}
