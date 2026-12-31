import type { BubbleStyle } from './read-bubble-styles.ts';

export type Declarations = Readonly<Record<string, string>>;

export const writePixels = (...lengths: readonly number[]): string => lengths.map((length) => `${length}px`).join(' ');

export const writeRule = (selector: string, declarations: Declarations): string =>
  `${selector}{${Object.entries(declarations)
    .map(([property, value]) => `${property}:${value}`)
    .join(';')}}`;

export const select = ({ id }: BubbleStyle): string => `[data-bubble="${id}"]`;

export const listSelectors = (styles: readonly BubbleStyle[]): string => `:is(${styles.map(select).join()})`;
