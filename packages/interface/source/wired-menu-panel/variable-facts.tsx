import { isRoomOwner, type WiredVariable } from '@volt/world';
import { Show } from 'solid-js';
import { FactList } from '../fact-list/fact-list.tsx';
import { followSource } from '../follow-source.ts';
import { ClearVariable } from './clear-variable.tsx';
import { isKept } from './is-kept.ts';
import type { VariablePageProps } from './variable-page-props.ts';
import styles from './wired-menu-panel.module.css';

const PLAYER_MADE = 0;

const LIFETIMES: ReadonlyMap<number, string> = new Map([
  [0, 'While the avatar is in the room'],
  [1, 'While the room is awake'],
  [10, 'Always'],
  [11, 'Always, for all rooms of the owner'],
]);

const listUses = (variable: WiredVariable): readonly string[] => {
  const uses: readonly (readonly [boolean, string])[] = [
    [variable.hasValue, 'read its value'],
    [variable.canBeWritten, 'change its value'],
    [variable.canBeGiven, 'give and take it'],
    [variable.canBeIntercepted, 'react to changes'],
    [variable.hasCreationTime, 'read when it was given'],
    [variable.hasUpdateTime, 'read when it changed'],
  ];
  return uses.filter(([isPossible]) => isPossible).map(([, use]) => use);
};

const listFacts = (variable: WiredVariable): Readonly<Record<string, string>> => ({
  'Made by': variable.type === PLAYER_MADE ? 'A box in this room' : 'The hotel',
  Kept: LIFETIMES.get(variable.availability) ?? 'By the hotel',
  'Boxes can': listUses(variable).join(', ') || 'see who holds it',
});

const listValueNames = ({ valueNames }: WiredVariable): Readonly<Record<string, string>> =>
  Object.fromEntries(valueNames);

export const VariableFacts = (props: VariablePageProps) => {
  const isOwner = followSource(props.controls.room, isRoomOwner);
  return (
    <div class={styles['scroll']}>
      <FactList facts={listFacts(props.variable)} />
      <Show when={props.variable.valueNames.size > 0}>
        <h4 class={styles['heading']}>Names of values</h4>
        <FactList facts={listValueNames(props.variable)} />
      </Show>
      <Show when={isOwner() && isKept(props.variable) && props.variable.id} keyed>
        {(variableId) => <ClearVariable controls={props.controls} variableId={variableId} />}
      </Show>
    </div>
  );
};
