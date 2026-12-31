import { findFreeWrapping, isPaidWrapping, type Wrapping, type WrappingOptions } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import type { ShapeFinder } from '../catalogue-controls.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './gift-order-panel.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { findBoxKey, findRibbonKey, listPaperColors } from './wrapping-names.ts';

interface WrappingFieldsProps {
  readonly wrapping: Wrapping;
  readonly options: WrappingOptions;
  readonly locateImage: (path: string) => string;
  readonly loadShapeFinder: () => Promise<ShapeFinder>;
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
  const findShape = createMemo(() => props.loadShapeFinder());
  const papers = () => listPaperColors(props.options.paidBoxTypeIds, findShape());
  const readText = useWindowTexts();
  return (
    <fieldset class={styles['paper']} disabled={props.isDisabled}>
      <strong class={styles['colorTitle']}>{readText('catalog.gift_wrapping.pick_color')}</strong>
      <div class={styles['colors']}>
        <Loading>
          <ColorChoice
            look="swatch"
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
  const readText = useWindowTexts();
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
      <Stepper name="box" choice={readText('catalog.gift_wrapping.pick_box')} isDisabled={false} onStep={stepBox} />
      <strong class={styles['boxTitle']}>{readText(findBoxKey(isPaid() ? boxNumber() : 'default'))}</strong>
      <span class={styles['boxPrice']}>
        <Show when={isPaid()} fallback={readText('catalog.gift_wrapping_new.freeprice')}>
          {readText('catalog.gift_wrapping_new.price', { price: '' })}
          <PriceTag
            price={{ credits: props.options.price, points: 0, pointsType: 0 }}
            locateImage={props.locateImage}
          />
        </Show>
      </span>
      <Stepper
        name="ribbon"
        choice={readText('catalog.gift_wrapping.pick_ribbon')}
        isDisabled={!hasRibbon()}
        onStep={stepRibbon}
      />
      <strong class={styles['ribbonTitle']}>{readText(findRibbonKey(props.wrapping.ribbonNumber))}</strong>
      <PaperChoice
        wrapping={props.wrapping}
        options={props.options}
        loadShapeFinder={props.loadShapeFinder}
        isDisabled={!hasColor()}
        onChange={props.onChange}
      />
    </>
  );
};
