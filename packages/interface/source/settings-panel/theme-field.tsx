import { createSignal, onSettled, Show } from 'solid-js';
import { SelectField } from '../select-field/select-field.tsx';
import type { ThemeControls } from '../theme-controls.ts';

interface ThemeFieldProps {
  readonly controls: ThemeControls;
}

export const ThemeField = (props: ThemeFieldProps) => {
  const [titles, setTitles] = createSignal<ReadonlyMap<string, string>>(new Map());
  onSettled(() => {
    const { loadTitle, themeIds } = props.controls;
    for (const themeId of themeIds) {
      loadTitle(themeId)
        .then((title) => setTitles((known) => new Map(known).set(themeId, title)))
        .catch(reportError);
    }
  });
  const options = () => props.controls.themeIds.map((value) => ({ value, title: titles().get(value) ?? value }));
  return (
    <>
      <SelectField
        title="Theme"
        options={options()}
        value={props.controls.chosenThemeId()}
        onChange={props.controls.chooseTheme}
      />
      <Show when={props.controls.hasFailed()}>
        <p role="alert">This theme did not work, so you see the standard look. You can choose another theme.</p>
      </Show>
    </>
  );
};
