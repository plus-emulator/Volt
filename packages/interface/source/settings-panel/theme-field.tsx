import { SelectField } from '../select-field/select-field.tsx';
import type { ThemeControls } from '../theme-controls.ts';

interface ThemeFieldProps {
  readonly controls: ThemeControls;
}

const STANDARD_THEME = '';

export const ThemeField = (props: ThemeFieldProps) => {
  const options = () => [
    { value: STANDARD_THEME, title: 'Habbo' },
    ...props.controls.themes.map(({ title }) => ({ value: title, title })),
  ];
  const choose = (chosenTitle: string): void =>
    props.controls.chooseTheme(props.controls.themes.find(({ title }) => title === chosenTitle));
  return (
    <SelectField
      title="Theme"
      options={options()}
      value={props.controls.chosenTheme()?.title ?? STANDARD_THEME}
      onChange={choose}
    />
  );
};
