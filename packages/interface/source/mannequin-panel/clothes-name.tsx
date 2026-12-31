import { ArtIcon } from '../art-icon/art-icon.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './mannequin-panel.module.css';

interface ClothesNameProps {
  readonly name: string;
  readonly isTyping: boolean;
  readonly onTouch: () => void;
  readonly onType: (name: string) => void;
  readonly onRename: () => void;
}

const LONGEST_NAME = 50;

export const ClothesName = (props: ClothesNameProps) => {
  const text = useWindowTexts();
  const type = (name: string): void => {
    props.onTouch();
    props.onType(name);
  };
  return (
    <div class={styles['naming']} data-typing={props.isTyping ? '' : undefined} onFocusIn={() => props.onTouch()}>
      <TextField
        type="text"
        label={text('mannequin.widget.set_name_hint')}
        text={props.name}
        longestText={LONGEST_NAME}
        onInput={type}
        onEnter={props.onRename}
      />
      <ArtIcon name="name-pen" title="" />
    </div>
  );
};
