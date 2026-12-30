import { findFreeWrapping, isPaidWrapping, type Wrapping, type WrappingOptions } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import type { FloorColorFinder } from '../catalogue-controls.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './gift-order-panel.module.css';
import { BOX_NAMES, listPaperColors, RIBBON_NAMES } from './wrapping-names.ts';

interface WrappingFieldsProps {
  readonly wrapping: Wrapping;
  readonly options: WrappingOptions;
  readonly locateImage: (path: string) => string;
  readonly loadFloorColors: () => Promise<FloorColorFinder>;
  readonly onChange: (wrapping: Wrapping) => void;
}

const FREE_BOX = -1;
const HEART_BOX = 8;
const UNRIBBONED_POSITION = 10;
const PLAIN_COLOR_BOXES = new Set([3, 4, 5, 6]);

interface StepperProps {
  readonly name: string;
  readonly choice: string;
  readonly isDisabled: boolean;
  readonly onStep: (step: number) => void;
}

const Stepper = (props: StepperProps) => (
  <fieldset class={styles['stepper']} data-step={props.name} aria-label={props.choice} title={props.choice}>
    <PushButton label={`Previous ${props.name}`} isDisabled={props.isDisabled} onPress={() => props.onStep(-1)}>
      <ArtIcon name="arrow-left" title="←" />
    </PushButton>
    <PushButton label={`Next ${props.name}`} isDisabled={props.isDisabled} onPress={() => props.onStep(1)}>
      <ArtIcon name="arrow-right" title="→" />
    </PushButton>
  </fieldset>
);

const stepThrough = (values: readonly number[], value: number, step: number): number =>
  values[(values.indexOf(value) + step + values.length) % values.length] ?? value;

const findRibbon = ({ ribbonNumbers }: WrappingOptions, boxNumber: number, ribbonNumber: number): number =>
  boxNumber === HEART_BOX ? (ribbonNumbers[UNRIBBONED_POSITION] ?? ribbonNumbers[0] ?? 0) : ribbonNumber;

const PaperChoice = (props: Omit<WrappingFieldsProps, 'locateImage'> & { readonly isDisabled: boolean }) => {
  const findColor = createMemo(() => props.loadFloorColors());
  const papers = () => listPaperColors(props.options.paidBoxTypeIds, findColor());
  return (
    <fieldset class={styles['paper']} disabled={props.isDisabled}>
      <strong class={styles['colorTitle']}>Choose a color for the box</strong>
      <div class={styles['colors']}>
        <Loading>
          <ColorChoice
            options={papers()}
            chosenCode={papers().find(({ boxTypeId }) => boxTypeId === props.wrapping.boxTypeId)?.hexCode ?? ''}
            onChoose={(hexCode) => {
              const paper = papers().find((color) => color.hexCode === hexCode);
              if (paper) props.onChange({ ...props.wrapping, boxTypeId: paper.boxTypeId });
            }}
          />
        </Loading>
      </div>
    </fieldset>
  );
};

export const WrappingFields = (props: WrappingFieldsProps) => {
  const isPaid = () => isPaidWrapping(props.options, props.wrapping);
  const boxNumber = () => (isPaid() ? props.wrapping.boxNumber : FREE_BOX);
  const hasRibbon = () => isPaid() && boxNumber() !== HEART_BOX;
  const hasColor = () => hasRibbon() && !PLAIN_COLOR_BOXES.has(boxNumber());
  const stepBox = (step: number): void => {
    const next = stepThrough([...props.options.boxNumbers, FREE_BOX], boxNumber(), step);
    if (next === FREE_BOX) props.onChange(findFreeWrapping(props.options));
    else {
      const boxTypeId = isPaid() ? props.wrapping.boxTypeId : (props.options.paidBoxTypeIds[0] ?? 0);
      const ribbonNumber = findRibbon(props.options, next, props.wrapping.ribbonNumber);
      props.onChange({ boxTypeId, boxNumber: next, ribbonNumber });
    }
  };
  const stepRibbon = (step: number): void =>
    props.onChange({
      ...props.wrapping,
      ribbonNumber: stepThrough(props.options.ribbonNumbers, props.wrapping.ribbonNumber, step),
    });
  return (
    <>
      <Stepper name="box" choice="Pick a box" isDisabled={false} onStep={stepBox} />
      <strong class={styles['boxTitle']}>{isPaid() ? (BOX_NAMES[boxNumber()] ?? '') : 'Basic gift box'}</strong>
      <span class={styles['boxPrice']}>
        <Show when={isPaid()} fallback="Price: Free">
          price: +{' '}
          <PriceTag
            price={{ credits: props.options.price, points: 0, pointsType: 0 }}
            locateImage={props.locateImage}
          />
        </Show>
      </span>
      <Stepper name="ribbon" choice="Pick a ribbon" isDisabled={!hasRibbon()} onStep={stepRibbon} />
      <strong class={styles['ribbonTitle']}>{RIBBON_NAMES[props.wrapping.ribbonNumber] ?? ''}</strong>
      <PaperChoice
        wrapping={props.wrapping}
        options={props.options}
        loadFloorColors={props.loadFloorColors}
        isDisabled={!hasColor()}
        onChange={props.onChange}
      />
    </>
  );
};
