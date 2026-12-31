import { createSignal, For, Show, untrack } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { HolderChoice } from '../wired-fields/holder-choice.tsx';
import { type FieldOption, RadioRows } from '../wired-fields/option-rows.tsx';
import { titled } from '../wired-fields/plain-fields.tsx';
import { Section } from '../wired-fields/section.tsx';
import { SourceStepper } from '../wired-fields/source-stepper.tsx';
import { FIRST_PICKS, SECOND_PICKS } from './pick-section.tsx';
import { locateSource, type SourceRow } from './source-rows.ts';
import type { WiredForm } from './wired-form.ts';
import styles from './wired-panel.module.css';

interface SourceSectionProps {
  readonly form: WiredForm;
  readonly isOpenAtFirst: boolean;
}

interface Quantified {
  readonly usual: readonly FieldOption[];
  readonly negative: readonly FieldOption[];
}

const QUANTITIES = [0, 1] as const;

const QUANTIFIED: ReadonlyMap<number, Quantified> = new Map([
  [
    1,
    {
      usual: titled(QUANTITIES, (value) => `wiredfurni.params.quantifier.furni.${value}`),
      negative: titled(QUANTITIES, (value) => `wiredfurni.params.quantifier.furni.neg.${value}`),
    },
  ],
  [
    2,
    {
      usual: titled(QUANTITIES, (value) => `wiredfurni.params.quantifier.users.${value}`),
      negative: titled(QUANTITIES, (value) => `wiredfurni.params.quantifier.users.neg.${value}`),
    },
  ],
  [
    3,
    {
      usual: titled(QUANTITIES, (value) => `wiredfurni.params.quantifier.variables.${value}`),
      negative: titled(QUANTITIES, (value) => `wiredfurni.params.quantifier.variables.neg.${value}`),
    },
  ],
]);

const PICK_BUTTONS = [
  { list: 'picks', source: FIRST_PICKS, icon: 'picks-1' },
  { list: 'secondPicks', source: SECOND_PICKS, icon: 'picks-2' },
] as const;

const PickButtons = (props: { readonly form: WiredForm; readonly row: SourceRow }) => {
  const hasSecondPicks = props.form.box.furnitureChoices.some((choices) => choices.includes(SECOND_PICKS));
  const source = (): number | undefined => {
    const place = locateSource(props.form, props.row);
    return place?.kind === 'furnitureSources' ? props.form.readSource(place.kind, place.slot) : undefined;
  };
  return (
    <Show when={hasSecondPicks}>
      <For each={PICK_BUTTONS.filter((button) => button.source === source())}>
        {({ icon, list }) => (
          <button
            class={styles['pick']}
            data-list={icon}
            type="button"
            title={props.form.text('wiredfurni.params.furni_picking.tooltip')}
            aria-label={props.form.text('wiredfurni.params.furni_picking.tooltip')}
            aria-pressed={props.form.pickList() === list ? 'true' : 'false'}
            onClick={() => props.form.choosePickList(list)}
          >
            <ArtIcon name={icon} title={icon.slice(-1)} />
          </button>
        )}
      </For>
    </Show>
  );
};

const Quantifier = (props: { readonly form: WiredForm; readonly quantified: Quantified }) => (
  <Section title={props.form.text('wiredfurni.params.quantifier_selection')}>
    <RadioRows
      form={props.form}
      options={props.form.box.isNegative ? props.quantified.negative : props.quantified.usual}
      value={props.form.settings().quantifier}
      onChange={(quantifier) => props.form.change({ quantifier })}
    />
  </Section>
);

const hasOtherSources = ({ box: { usualSettings }, settings }: WiredForm): boolean =>
  settings().quantifier !== 0 ||
  (['furnitureSources', 'playerSources'] as const).some((kind) =>
    settings()[kind].some((source, slot) => source !== usualSettings[kind][slot]),
  );

export const SourceSection = (props: SourceSectionProps) => {
  const quantified = QUANTIFIED.get(props.form.box.quantified);
  const rows = props.form.rows.filter(({ optionAt }) => optionAt === undefined);
  const [isOpen, setIsOpen] = createSignal(untrack(() => props.isOpenAtFirst || hasOtherSources(props.form)));
  return (
    <Show when={quantified !== undefined || rows.length > 0}>
      <div class={styles['advanced']} data-open={isOpen() ? '' : undefined}>
        <div class={styles['expand']}>
          <LinkButton onPress={() => setIsOpen(!isOpen())}>
            {props.form.text(isOpen() ? 'wiredfurni.params.sources.collapse' : 'wiredfurni.params.sources.expand')}
          </LinkButton>
        </div>
        <Show when={isOpen()}>
          <Show when={quantified}>{(choice) => <Quantifier form={props.form} quantified={choice()} />}</Show>
          <For each={rows}>
            {(row) => (
              <fieldset class={styles['plain']} disabled={!props.form.isRowUsed(row)}>
                <Section
                  title={props.form.text(row.title)}
                  aside={
                    <>
                      <HolderChoice form={props.form} row={row} />
                      <PickButtons form={props.form} row={row} />
                    </>
                  }
                >
                  <SourceStepper form={props.form} row={row} />
                </Section>
              </fieldset>
            )}
          </For>
        </Show>
      </div>
    </Show>
  );
};
