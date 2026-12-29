import { findFreeWrapping, isPaidWrapping, type Wrapping, type WrappingOptions } from '@volt/world';
import { Show } from 'solid-js';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import styles from './gift-order-panel.module.css';
import { BOX_NAMES, listPaperColors, RIBBON_NAMES } from './wrapping-names.ts';

interface WrappingFieldsProps {
  readonly wrapping: Wrapping;
  readonly options: WrappingOptions;
  readonly onChange: (wrapping: Wrapping) => void;
}

const FREE_BOX = -1;
const FREE_OPTION = { value: FREE_BOX, title: 'Plain box, free' };

const nameNumbers = (numbers: readonly number[], names: Readonly<Record<number, string>>) =>
  numbers.map((value) => ({ value, title: names[value] ?? `Number ${value}` }));

export const WrappingFields = (props: WrappingFieldsProps) => {
  const papers = () => listPaperColors(props.options.paidBoxTypeIds);
  const isPaid = () => isPaidWrapping(props.options, props.wrapping);
  const chooseBox = (boxNumber: number): void => {
    if (boxNumber === FREE_BOX) {
      props.onChange(findFreeWrapping(props.options));
      return;
    }
    const boxTypeId = isPaid() ? props.wrapping.boxTypeId : (props.options.paidBoxTypeIds[0] ?? 0);
    props.onChange({ ...props.wrapping, boxTypeId, boxNumber });
  };
  const choosePaper = (hexCode: string): void => {
    const paper = papers().find((color) => color.hexCode === hexCode);
    if (paper) props.onChange({ ...props.wrapping, boxTypeId: paper.boxTypeId });
  };
  return (
    <>
      <div class={styles['shape']}>
        <SelectField
          title="Box"
          options={[FREE_OPTION, ...nameNumbers(props.options.boxNumbers, BOX_NAMES)]}
          value={isPaid() ? props.wrapping.boxNumber : FREE_BOX}
          onChange={chooseBox}
        />
        <Show when={isPaid()}>
          <SelectField
            title="Ribbon"
            options={nameNumbers(props.options.ribbonNumbers, RIBBON_NAMES)}
            value={props.wrapping.ribbonNumber}
            onChange={(ribbonNumber) => props.onChange({ ...props.wrapping, ribbonNumber })}
          />
        </Show>
      </div>
      <Show when={isPaid()}>
        <ColorChoice
          options={papers()}
          chosenCode={papers().find(({ boxTypeId }) => boxTypeId === props.wrapping.boxTypeId)?.hexCode ?? ''}
          onChoose={choosePaper}
        />
      </Show>
    </>
  );
};
