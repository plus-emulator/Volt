import { createSignal, onSettled, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import type { ThemeControls } from '../theme-controls.ts';
import { GlassClarityField } from './glass-clarity-field.tsx';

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
      <Show when={props.controls.themeIds.length > 1}>
        <SelectField
          title="Theme"
          options={options()}
          value={props.controls.chosenThemeId()}
          onChange={props.controls.chooseTheme}
        />
      </Show>
      <Show when={props.controls.settings()?.darkMode} keyed>
        {({ isOn, turn }) => <CheckField title="Dark mode" isChecked={isOn()} onChange={turn} />}
      </Show>
      <Show when={props.controls.settings()?.glassClarity} keyed>
        {({ change, frost }) => <GlassClarityField frost={frost()} onChange={change} />}
      </Show>
      <Show when={props.controls.hasFailed()}>
        <p role="alert">This theme did not work, so you see the standard look. You can choose another theme.</p>
      </Show>
    </>
  );
};
