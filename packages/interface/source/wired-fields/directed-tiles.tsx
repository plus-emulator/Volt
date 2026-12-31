import { ownWords } from './field-text.ts';
import { createSignal } from 'solid-js';
import { SliderSteps } from '../slider-field/slider-steps.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import numberStyles from './number-fields.module.css';
import { RadioRows } from './option-rows.tsx';
import { section } from './section.tsx';

const FURTHEST = 20;
const FORWARD = 1;
const BACKWARD = -1;

interface DirectionIcons {
  readonly forward: string;
  readonly backward: string;
}

export const directedTiles = (
  axis: 'horizontal' | 'vertical',
  at: number,
  { backward, forward }: DirectionIcons,
): WiredField => {
  const title = `wiredfurni.params.movement.${axis}.selection` as const;
  const options = [
    { value: FORWARD, title: ownWords(forward), icon: forward },
    { value: BACKWARD, title: ownWords(backward), icon: backward },
  ];
  return section(title, [
    (props) => {
      const tiles = (): number => Math.abs(props.form.readNumber(at));
      const [side, setSide] = createSignal(props.form.readNumber(at) < 0 ? BACKWARD : FORWARD);
      const write = (wantedSide: number, distance: number): void => {
        setSide(wantedSide);
        props.form.writeNumber(at, distance === 0 ? 0 : wantedSide * distance);
      };
      const distance = (): string =>
        props.form.text(`wiredfurni.params.movement.${axis}.distance`, { distance: tiles() });
      return (
        <>
          <RadioRows
            form={props.form}
            options={options}
            columns={4}
            value={side()}
            onChange={(wantedSide) => write(wantedSide, tiles())}
          />
          <span>{distance()}</span>
          <div class={numberStyles['steps']}>
            <SliderSteps
              title={distance()}
              least={0}
              most={FURTHEST}
              value={tiles()}
              onChange={(wanted) => write(side(), wanted)}
            />
          </div>
        </>
      );
    },
  ]);
};
