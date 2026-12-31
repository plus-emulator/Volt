import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { nameKnown } from '../name-known.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWiredTexts, type WiredTextReader } from '../wired-texts.tsx';
import { locateSource, type SourceKind, type SourceRow } from '../wired-panel/source-rows.ts';
import type { WiredForm } from '../wired-panel/wired-form.ts';
import numberStyles from './number-fields.module.css';
import styles from './source-stepper.module.css';

const CHOICES = { furnitureSources: 'furnitureChoices', playerSources: 'playerChoices' } as const;
const FURNITURE_SOURCES = [0, 100, 101, 110, 200, 201, 900, 901] as const;
const PLAYER_SOURCES = [0, 10, 11, 100, 101, 102, 200, 201, 900] as const;

const nameSource = (kind: SourceKind, source: number, text: WiredTextReader): string =>
  kind === 'furnitureSources'
    ? nameKnown(FURNITURE_SOURCES, source, (known) => text(`wiredfurni.params.sources.furni.${known}`))
    : nameKnown(PLAYER_SOURCES, source, (known) => text(`wiredfurni.params.sources.users.${known}`));

export const SourceStepper = (props: { readonly form: WiredForm; readonly row: SourceRow }) => {
  const text = useWiredTexts();
  return (
    <Show when={locateSource(props.form, props.row)}>
      {(place) => {
        const choices = (): readonly number[] => props.form.box[CHOICES[place().kind]][place().slot] ?? [];
        const chosen = (): number => props.form.readSource(place().kind, place().slot);
        const title = (): string => nameSource(place().kind, chosen(), text);
        const step = (distance: number): void => {
          const next = choices().at((choices().indexOf(chosen()) + distance) % choices().length);
          if (next !== undefined) props.form.writeSource(place().kind, place().slot, next);
        };
        return (
          <div class={[numberStyles['steps'], styles['stepper']]}>
            <PushButton
              label={`${props.form.text(props.row.title)} −`}
              isDisabled={choices().length < 2}
              onPress={() => step(-1)}
            >
              <ArtIcon name="arrow-left" title="←" />
            </PushButton>
            <output class={styles['source']}>{title()}</output>
            <PushButton
              label={`${props.form.text(props.row.title)} +`}
              isDisabled={choices().length < 2}
              onPress={() => step(1)}
            >
              <ArtIcon name="arrow-right" title="→" />
            </PushButton>
          </div>
        );
      }}
    </Show>
  );
};
