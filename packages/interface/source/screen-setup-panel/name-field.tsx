import textStyles from '../text-field/text-field.module.css';

interface NameFieldProps {
  readonly label: string;
  readonly hint?: string;
  readonly name: string;
  readonly longestName: number;
  readonly onInput: (name: string) => void;
}

const SPACES = / /g;
const REFUSED_CHARACTERS = /[^a-z0-9_]/g;

export const NameField = (props: NameFieldProps) => (
  <input
    class={textStyles['field']}
    type="text"
    aria-label={props.label}
    placeholder={props.hint}
    autocomplete="off"
    maxlength={props.longestName}
    value={props.name}
    onInput={({ currentTarget }) => {
      const name = currentTarget.value.toLowerCase().replaceAll(SPACES, '_').replaceAll(REFUSED_CHARACTERS, '');
      if (name !== currentTarget.value) currentTarget.value = name;
      props.onInput(name);
    }}
  />
);
