import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface GroupFieldProps {
  readonly group: string;
  readonly onChange: (group: string) => void;
}

const LONGEST_GROUP = 64;

export const GroupField = (props: GroupFieldProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <LabelledField title={readText('wired.ui.window_id')}>
        <TextField
          type="text"
          label={readText('wired.ui.window_id')}
          hint=""
          text={props.group}
          longestText={LONGEST_GROUP}
          onInput={props.onChange}
        />
      </LabelledField>
      <p>{readText('wired.ui.window_id.description')}</p>
    </>
  );
};
