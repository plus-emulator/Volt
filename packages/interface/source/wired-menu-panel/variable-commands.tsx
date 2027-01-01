import { FURNITURE_HOLDER, isRoomOwner, PLAYER_HOLDER, type WiredVariable } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import { ClearVariable } from './clear-variable.tsx';
import { MarkedHolders } from './marked-holders.tsx';
import { isKeptVariable } from '../is-kept-variable.ts';
import { MADE_BY_HOTEL, MADE_BY_PLAYER } from './read-variable.ts';
import styles from './variables-page.module.css';

interface VariableCommandsProps {
  readonly controls: Pick<HotelControls, 'picking' | 'room' | 'view' | 'wired' | 'wiredMenu'>;
  readonly variable: WiredVariable | undefined;
  readonly onManage: (variableId: string) => void;
}

const isHeld = ({ holder }: WiredVariable): boolean => holder === FURNITURE_HOLDER || holder === PLAYER_HOLDER;

const canMark = (variable: WiredVariable): boolean =>
  !variable.isLimitedToStack && isHeld(variable) && variable.type !== MADE_BY_HOTEL;

const canManage = (variable: WiredVariable): boolean =>
  !variable.isLimitedToStack && variable.holder === PLAYER_HOLDER && isKeptVariable(variable);

const canClear = (variable: WiredVariable): boolean =>
  isHeld(variable) && variable.canBeGiven && isKeptVariable(variable) && variable.type === MADE_BY_PLAYER;

export const VariableCommands = (props: VariableCommandsProps) => {
  const text = useWiredTexts();
  const { room } = props.controls;
  const { wired } = props.controls.wired;
  const { commands } = props.controls.wiredMenu;
  const isOwner = followSource(room, isRoomOwner);
  const canChange = followSource(wired, (source) => source.canChange);
  const [isMarking, setIsMarking] = createSignal(false);
  const choose = (isPossible: (variable: WiredVariable) => boolean): WiredVariable | undefined =>
    props.variable && isPossible(props.variable) ? props.variable : undefined;
  const markable = createMemo(() => choose(canMark));
  const managed = createMemo(() => choose(canManage));
  const clear = (variableId: string): void => {
    setIsMarking(false);
    commands.clearVariable(variableId);
  };
  return (
    <div class={styles['commands']}>
      <PushButton isDisabled={!markable()} onPress={() => setIsMarking(!isMarking())}>
        {text(
          isMarking()
            ? 'wiredmenu.variable_overview.unhighlight_holders'
            : 'wiredmenu.variable_overview.highlight_holders',
        )}
      </PushButton>
      <PushButton isDisabled={!managed()} onPress={() => props.onManage(managed()?.id ?? '')}>
        {text('wiredmenu.variable_overview.manage')}
      </PushButton>
      <ClearVariable variable={isOwner() && canChange() ? choose(canClear) : undefined} onClear={clear} />
      <Show when={isMarking() && markable()}>
        {(variable) => (
          <MarkedHolders controls={props.controls} variable={variable()} onStop={() => setIsMarking(false)} />
        )}
      </Show>
    </div>
  );
};
