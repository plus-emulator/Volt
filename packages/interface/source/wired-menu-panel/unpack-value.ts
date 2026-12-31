import type { WiredVariable } from '@volt/world';

interface PackedForm {
  readonly largest: number;
  readonly write: (value: number) => string;
}

const BYTE = 256;
const TWO_BYTES = 65_535;
const THREE_BYTES = 16_777_215;

const readByte = (value: number, position: number): number => Math.floor(value / BYTE ** position) % BYTE;

const readSignedByte = (value: number, position: number): number => {
  const byte = readByte(value, position);
  return byte < BYTE / 2 ? byte : byte - BYTE;
};

const PACKED_FORMS: Readonly<Record<string, PackedForm>> = {
  '@projectile.animation.position': {
    largest: TWO_BYTES,
    write: (value) => `x: ${readSignedByte(value, 1)}, y: ${readSignedByte(value, 0)}`,
  },
  '@position': { largest: TWO_BYTES, write: (value) => `x: ${readByte(value, 1)}, y: ${readByte(value, 0)}` },
  '@occupation': {
    largest: THREE_BYTES,
    write: (value) => `x: ${readByte(value, 2)}, y: ${readByte(value, 1)}, r: ${readByte(value, 0)}`,
  },
  '~recolorable_furni.color.rgb': {
    largest: THREE_BYTES,
    write: (value) => `#${value.toString(16).toUpperCase().padStart(6, '0')}`,
  },
  '~recolorable_furni.color.hsl': {
    largest: THREE_BYTES,
    write: (value) => `hsl(${readByte(value, 2)},${readByte(value, 1)},${readByte(value, 0)})`,
  },
};

export const unpackValue = ({ name, valueNames }: WiredVariable, value: number): string | undefined => {
  const form = valueNames.size > 0 && Object.hasOwn(PACKED_FORMS, name) ? PACKED_FORMS[name] : undefined;
  return form && value >= 0 && value <= form.largest ? form.write(value) : undefined;
};
