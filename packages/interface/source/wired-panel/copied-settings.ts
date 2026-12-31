import type { WiredBox, WiredSettings } from '@volt/world';

interface CopiedSettings extends Pick<WiredBox, 'category' | 'code'> {
  readonly settings: WiredSettings;
}

let copied: CopiedSettings | undefined;

export const copySettings = ({ category, code }: WiredBox, settings: WiredSettings): void => {
  copied = { category, code, settings };
};

export const findCopiedSettings = ({ category, code }: WiredBox): WiredSettings | undefined =>
  copied?.category === category && copied.code === code ? copied.settings : undefined;
