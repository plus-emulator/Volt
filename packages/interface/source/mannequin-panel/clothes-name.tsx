import { ArtIcon } from '../art-icon/art-icon.tsx';
import { createDraft } from '../create-draft.ts';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './mannequin-panel.module.css';

interface ClothesNameProps {
  readonly name: string;
  readonly onRename: (name: string) => void;
}

const LONGEST_NAME = 50;

export const ClothesName = (props: ClothesNameProps) => {
  const text = useWindowTexts();
  const [draft, setDraft] = createDraft(() => props.name);
  const rename = (): void => {
    if (draft() !== props.name) props.onRename(draft());
  };
  return (
    <div class={styles['naming']}>
      <TextField
        type="text"
        label={text('mannequin.widget.set_name_hint')}
        text={draft()}
        longestText={LONGEST_NAME}
        onInput={setDraft}
        onEnter={rename}
        onLeave={rename}
      />
      <ArtIcon name="name-pen" title="" />
    </div>
  );
};
