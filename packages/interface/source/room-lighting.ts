export interface LampSettings {
  readonly lampTypes: ReadonlySet<number>;
  readonly reversedLampTypes: ReadonlySet<number>;
  readonly brightness: number;
  readonly reach: number;
  readonly dimming: number;
}

export interface RoomLighting {
  readonly showLamps: (settings: LampSettings) => () => void;
}
