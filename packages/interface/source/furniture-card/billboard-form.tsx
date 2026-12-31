import type { Billboard } from '@volt/world';
import { For } from 'solid-js';
import { NumberField } from '../number-field/number-field.tsx';
import { TextField } from '../text-field/text-field.tsx';

interface BillboardFormProps {
  readonly billboard: Billboard;
  readonly onChange: (change: Partial<Billboard>) => void;
}

const LONGEST_ADDRESS = 500;
const FARTHEST = 10_000;
const PERCENT = 100;
const ANY_OFFSET = { least: -FARTHEST, most: FARTHEST, unit: 1 };
const ADDRESSES = [
  { name: 'imageUrl', title: 'Address of the picture' },
  { name: 'linkUrl', title: 'Address to open' },
] as const;
const MEASURES = [
  { name: 'offsetX', title: 'Right', ...ANY_OFFSET },
  { name: 'offsetY', title: 'Down', ...ANY_OFFSET },
  { name: 'offsetZ', title: 'Depth', ...ANY_OFFSET },
  { name: 'scale', title: 'Size in %', least: 10, most: 500, unit: PERCENT },
  { name: 'opacity', title: 'Opacity in %', least: 0, most: PERCENT, unit: PERCENT },
] as const;

export const BillboardForm = (props: BillboardFormProps) => (
  <>
    <For each={ADDRESSES}>
      {({ name, title }) => (
        <TextField
          type="text"
          label={title}
          text={props.billboard[name]}
          longestText={LONGEST_ADDRESS}
          onInput={(address) => props.onChange({ [name]: address })}
        />
      )}
    </For>
    <For each={MEASURES}>
      {({ least, most, name, title, unit }) => (
        <NumberField
          title={title}
          value={Math.round(props.billboard[name] * unit)}
          least={least}
          most={most}
          onChange={(value) => props.onChange({ [name]: value / unit })}
        />
      )}
    </For>
  </>
);
