import { findFreeWrapping, isPaidWrapping, type Wrapping, type WrappingOptions } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './gift-order-panel.module.css';
import { BOX_NAMES, listPaperColors, RIBBON_NAMES } from './wrapping-names.ts';

interface WrappingFieldsProps {
  readonly wrapping: Wrapping;
  readonly options: WrappingOptions;
  readonly onChange: (wrapping: Wrapping) => void;
}

const FREE_BOX = -1;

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

export const WrappingFields = (props: WrappingFieldsProps) => {
  const papers = () => listPaperColors(props.options.paidBoxTypeIds);
  const isPaid = () => isPaidWrapping(props.options, props.wrapping);
  const boxNumber = () => (isPaid() ? props.wrapping.boxNumber : FREE_BOX);
  const stepBox = (step: number): void => {
    const next = stepThrough([FREE_BOX, ...props.options.boxNumbers], boxNumber(), step);
    if (next === FREE_BOX) props.onChange(findFreeWrapping(props.options));
    else {
      const boxTypeId = isPaid() ? props.wrapping.boxTypeId : (props.options.paidBoxTypeIds[0] ?? 0);
      props.onChange({ ...props.wrapping, boxTypeId, boxNumber: next });
    }
  };
  const stepRibbon = (step: number): void =>
    props.onChange({
      ...props.wrapping,
      ribbonNumber: stepThrough(props.options.ribbonNumbers, props.wrapping.ribbonNumber, step),
    });
  return (
    <>
      <Stepper
        name="box"
        choice={isPaid() ? (BOX_NAMES[boxNumber()] ?? `Box ${boxNumber()}`) : 'Basic gift box'}
        isDisabled={false}
        onStep={stepBox}
      />
      <strong class={styles['boxTitle']}>Pick a box</strong>
      <span class={styles['boxPrice']}>
        {isPaid() ? `Gift wrapping cost ${props.options.price} Credits.` : 'Price: Free'}
      </span>
      <Stepper
        name="ribbon"
        choice={RIBBON_NAMES[props.wrapping.ribbonNumber] ?? ''}
        isDisabled={!isPaid()}
        onStep={stepRibbon}
      />
      <strong class={styles['ribbonTitle']}>Pick a ribbon</strong>
      <strong class={styles['colorTitle']}>Choose a color for the box</strong>
      <div class={styles['colors']}>
        <ColorChoice
          options={isPaid() ? papers() : []}
          chosenCode={papers().find(({ boxTypeId }) => boxTypeId === props.wrapping.boxTypeId)?.hexCode ?? ''}
          onChoose={(hexCode) => {
            const paper = papers().find((color) => color.hexCode === hexCode);
            if (paper) props.onChange({ ...props.wrapping, boxTypeId: paper.boxTypeId });
          }}
        />
      </div>
    </>
  );
};
