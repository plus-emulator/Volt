import { onCleanup, Show } from 'solid-js';
import { StepField } from '../step-field/step-field.tsx';
import type { SourceKind, WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { ChoiceField } from './choice-field.tsx';
import type { Options } from './plain-fields.tsx';

interface SourceSlots {
  readonly furniture?: number;
  readonly player?: number;
}

export interface HolderField extends SourceSlots {
  readonly at: number;
  readonly holders?: readonly number[];
}

export const FURNITURE_HOLDER = 0;
export const PLAYER_HOLDER = 1;
export const ROOM_HOLDER = -10;
export const STACK_HOLDER = -20;

const FURNITURE_SOURCE_TITLES: ReadonlyMap<number, string> = new Map([
  [0, 'The furniture that started it'],
  [100, 'The furniture you choose'],
  [101, 'The second furniture you choose'],
  [110, 'The snapshot'],
  [200, 'The furniture from the selector'],
  [201, 'The furniture from the signal'],
  [900, 'All furniture in the room'],
  [901, 'All furniture this stack moves'],
]);

const PLAYER_SOURCE_TITLES: ReadonlyMap<number, string> = new Map([
  [0, 'The avatar that started it'],
  [10, 'The avatar the bot reached'],
  [11, 'The clicked avatar'],
  [100, 'The bot with this name'],
  [101, 'The avatar with this name'],
  [102, 'The pet with this name'],
  [200, 'The avatars from the selector'],
  [201, 'The avatars from the signal'],
  [900, 'Everyone in the room'],
]);

const HOLDER_TITLES: ReadonlyMap<number, string> = new Map([
  [FURNITURE_HOLDER, 'Furniture'],
  [PLAYER_HOLDER, 'Avatar'],
  [ROOM_HOLDER, 'Room'],
  [STACK_HOLDER, 'This run of the stack'],
]);

const ALL_HOLDERS = [...HOLDER_TITLES.keys()];

const nameOptions = (values: readonly number[], titles: ReadonlyMap<number, string>): Options<number> =>
  values.map((value) => ({ value, title: titles.get(value) ?? `Source ${value}` }));

export const nameHolder = (holder: number): string => HOLDER_TITLES.get(holder) ?? '';

export const listHolders = (holders: readonly number[] = ALL_HOLDERS): Options<number> =>
  nameOptions(holders, HOLDER_TITLES);

const listSources = ({ box }: WiredForm, kind: SourceKind, slot: number): Options<number> =>
  kind === 'furnitureSources'
    ? nameOptions(box.furnitureChoices[slot] ?? [], FURNITURE_SOURCE_TITLES)
    : nameOptions(box.playerChoices[slot] ?? [], PLAYER_SOURCE_TITLES);

const source =
  (kind: SourceKind, slot: number, title: string): WiredField =>
  (props) => (
    <Show when={listSources(props.form, kind, slot).length > 1}>
      <StepField
        title={title}
        options={listSources(props.form, kind, slot)}
        value={props.form.readSource(kind, slot)}
        onChange={(chosen) => props.form.writeSource(kind, slot, chosen)}
      />
    </Show>
  );

export const furniture = (slot = 0, title = 'Which furniture'): WiredField => {
  const Source = source('furnitureSources', slot, title);
  return (props) => {
    onCleanup(props.form.showFurnitureSlot(slot));
    return <Source form={props.form} />;
  };
};

export const players = (slot = 0, title = 'Which avatars'): WiredField => source('playerSources', slot, title);

export const HolderSource = (props: {
  readonly form: WiredForm;
  readonly holder: number;
  readonly slots: SourceSlots;
}) => {
  const Furniture = furniture(props.slots.furniture);
  const Players = players(props.slots.player);
  return (
    <>
      <Show when={props.holder === FURNITURE_HOLDER && props.slots.furniture !== undefined}>
        <Furniture form={props.form} />
      </Show>
      <Show when={props.holder === PLAYER_HOLDER && props.slots.player !== undefined}>
        <Players form={props.form} />
      </Show>
    </>
  );
};

export const holder =
  (title: string, field: HolderField): WiredField =>
  (props) => (
    <>
      <ChoiceField
        title={title}
        options={listHolders(field.holders)}
        value={props.form.readNumber(field.at)}
        onChange={(chosen) => props.form.writeNumber(field.at, chosen)}
      />
      <HolderSource form={props.form} holder={props.form.readNumber(field.at)} slots={field} />
    </>
  );
