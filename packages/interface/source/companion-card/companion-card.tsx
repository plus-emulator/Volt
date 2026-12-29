import { type Avatar, findCompanionPermissions } from '@volt/world';
import { createMemo, Loading, Match, Show, Switch } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import { BotCommands } from './bot-commands.tsx';
import styles from './companion-card.module.css';
import { PetCommands } from './pet-commands.tsx';
import { PetFacts } from './pet-facts.tsx';

interface CompanionCardProps {
  readonly target: Avatar;
  readonly controls: RoomControls;
}

export const CompanionCard = (props: CompanionCardProps) => {
  const { companions, player, room, selection, view } = props.controls;
  const kind = () => (props.target.kind === 'pet' ? 'pet' : 'bot');
  const isPet = () => kind() === 'pet';
  const petNames = createMemo(() => companions.loadPetNames());
  const permissions = followSource(room, () => findCompanionPermissions(room, player, props.target));
  const pickUp = (): void => companions.commands.pickUp({ kind: kind(), id: props.target.accountId });
  const summary = () => (
    <div class={styles['summary']}>
      <Loading>
        <FigureImage avatar={props.target} loadFigureImage={view.loadFigureImage} />
      </Loading>
      <div class={styles['details']}>
        <strong class={styles['name']}>{props.target.name}</strong>
        <p class={styles['fact']}>{isPet() ? petNames().nameFigure(props.target.figure) : props.target.motto}</p>
        <Show when={isPet()}>
          <PetFacts petId={props.target.accountId} controls={companions} />
        </Show>
        <p class={styles['fact']}>Owner: {props.target.owner?.name}</p>
      </div>
    </div>
  );
  const pickUpButton = () => (
    <Show when={permissions().canPickUp}>
      <PushButton onPress={pickUp}>Pick up</PushButton>
    </Show>
  );
  return (
    <SelectionCard label={`Selected ${kind()}`} summary={summary()} onClose={selection.deselect}>
      <Switch>
        <Match when={isPet() && props.target.accountId} keyed>
          <PetCommands pet={props.target} controls={props.controls} isOwn={permissions().canChange}>
            {pickUpButton()}
          </PetCommands>
        </Match>
        <Match when={permissions().canChange}>
          <BotCommands bot={props.target} controls={companions}>
            {pickUpButton()}
          </BotCommands>
        </Match>
        <Match when={true}>{pickUpButton()}</Match>
      </Switch>
    </SelectionCard>
  );
};
