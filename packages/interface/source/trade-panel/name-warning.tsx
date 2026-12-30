import { type Avatar, type Friends, findPlayerAvatar, type Room } from '@volt/world';
import { createMemo, createSignal, type Element as SolidElement, Show, useContext } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { PainterProvider } from '../painters.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { findSimilarNames } from './find-similar-names.ts';
import styles from './name-warning.module.css';

const READING_MILLISECONDS = 6000;

interface NameWarningProps {
  readonly partnerId: number;
  readonly room: Room;
  readonly friends: Friends;
  readonly onOpenProfile: (accountId: number) => void;
}

interface PartnerWarningProps {
  readonly partner: Avatar;
  readonly children: SolidElement;
  readonly onOpenProfile: () => void;
  readonly onClose: () => void;
}

interface SimilarNamesProps {
  readonly title: string;
  readonly names: readonly string[];
}

const SimilarNames = (props: SimilarNamesProps) => (
  <Show when={props.names.length > 0}>
    <div class={styles['similar']}>
      <strong>{props.title}</strong>
      <p class={styles['names']}>{props.names.join(', ')}</p>
    </div>
  </Show>
);

const PartnerWarning = (props: PartnerWarningProps) => {
  const { loadCompanionHead } = useContext(PainterProvider);
  const readyAt = performance.now() + READING_MILLISECONDS;
  const secondsLeft = createCountdown(() => readyAt);
  const close = (): void => {
    if (secondsLeft() === 0) props.onClose();
  };
  return (
    <Panel title="Is this who you think it is?" frame="red" rules={{ place: 'center' }} onClose={close}>
      <div class={styles['warning']}>
        <p class={styles['text']}>
          The name {props.partner.name} looks almost the same as another name you may know. Check who you are trading
          with before you give anything away.
        </p>
        <div class={styles['partner']}>
          <span class={styles['figure']}>
            <FigureImage avatar={props.partner} loadFigureImage={loadCompanionHead} />
          </span>
          <span>
            <span class={styles['label']}>You are trading with</span>
            <strong class={styles['name']}>{props.partner.name}</strong>
          </span>
          <PushButton onPress={props.onOpenProfile}>Show profile</PushButton>
        </div>
        {props.children}
        <div class={styles['commands']}>
          <PushButton isDisabled={secondsLeft() > 0} onPress={close}>
            Close
          </PushButton>
          <Show when={secondsLeft() > 0}>
            <span class={styles['label']}>{secondsLeft()} s</span>
          </Show>
        </div>
      </div>
    </Panel>
  );
};

const readNames = (named: Iterable<{ readonly name: string }>): readonly string[] =>
  Array.from(named, ({ name }) => name);

export const NameWarning = (props: NameWarningProps) => {
  const [isRead, setIsRead] = createSignal(false);
  const partner = createMemo(() => findPlayerAvatar(props.room.avatars, props.partnerId));
  const namesInRoom = createMemo(() => {
    const players = props.room.avatars.values().filter(({ kind }) => kind === 'player');
    return findSimilarNames(partner()?.name ?? '', readNames(players));
  });
  const friendNames = createMemo(() =>
    findSimilarNames(partner()?.name ?? '', readNames(props.friends.friendsById.values())),
  );
  const suspect = () => (!isRead() && namesInRoom().length + friendNames().length > 0 ? partner() : undefined);
  return (
    <Show when={suspect()}>
      {(avatar) => (
        <PartnerWarning
          partner={avatar()}
          onOpenProfile={() => props.onOpenProfile(props.partnerId)}
          onClose={() => setIsRead(true)}
        >
          <SimilarNames title="Similar names in this room" names={namesInRoom()} />
          <SimilarNames title="Similar names among your friends" names={friendNames()} />
        </PartnerWarning>
      )}
    </Show>
  );
};
