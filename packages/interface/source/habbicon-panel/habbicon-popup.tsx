import type { Habbicon } from '@volt/world';
import { createSignal, Match, onSettled, Show, Switch } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { PopupPlace } from './create-popup-choice.ts';
import styles from './habbicon-popup.module.css';
import { HabbiconPrice } from './habbicon-price.tsx';
import { hasPrice } from './measure-collection.ts';

interface HabbiconPopupProps {
  readonly habbicon: Habbicon;
  readonly title: string;
  readonly place: PopupPlace;
  readonly controls: Pick<HotelControls, 'habbicons' | 'locateImage'>;
  readonly onBuy: () => void;
  readonly onAct: () => void;
  readonly onClose: () => void;
}

const HabbiconAction = (props: Pick<HabbiconPopupProps, 'habbicon' | 'controls' | 'onAct'>) => {
  const readText = useWindowTexts();
  const { commands } = props.controls.habbicons;
  const act = (command: (habbiconId: number) => void): void => {
    command(props.habbicon.id);
    props.onAct();
  };
  return (
    <Switch fallback={<span class={styles['state']}>{readText('habbicon.popup.desc.not_owned')}</span>}>
      <Match when={props.habbicon.state === 'claimable'}>
        <span class={styles['action']}>
          <PushButton isMainAction onPress={() => act(commands.claim)}>
            {readText('habbicon_reward.claim')}
          </PushButton>
        </span>
      </Match>
      <Match when={props.habbicon.state === 'owned'}>
        <span class={styles['action']}>
          <PushButton isMainAction onPress={() => act((habbiconId) => commands.changeFavourite(habbiconId, true))}>
            {readText('habbicon.favourite.add')}
          </PushButton>
        </span>
      </Match>
      <Match when={props.habbicon.state === 'favourite'}>
        <span class={[styles['action'], styles['removal']]}>
          <PushButton isMainAction onPress={() => act((habbiconId) => commands.changeFavourite(habbiconId, false))}>
            {readText('habbicon.favourite.remove')}
          </PushButton>
        </span>
      </Match>
    </Switch>
  );
};

export const HabbiconPopup = (props: HabbiconPopupProps) => {
  const readText = useWindowTexts();
  const { locateImage } = props.controls;
  const [popup, setPopup] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  onSettled(() => popup()?.showPopover());
  return (
    <aside
      ref={setPopup}
      class={styles['popup']}
      style={{ '--left': `${props.place.left}px`, '--bottom': `${props.place.bottom}px` }}
      popover="auto"
      onToggle={({ newState }) => {
        if (newState === 'closed') props.onClose();
      }}
    >
      <b>{props.title}</b>
      <HabbiconAction habbicon={props.habbicon} controls={props.controls} onAct={props.onAct} />
      <Show when={props.habbicon.state === 'missing' && hasPrice(props.habbicon.price)}>
        <span class={styles['offer']}>
          <HabbiconPrice price={props.habbicon.price} locateImage={locateImage} />
          <PushButton isMainAction onPress={props.onBuy}>
            {readText('generic.buy')}
          </PushButton>
        </span>
      </Show>
    </aside>
  );
};
