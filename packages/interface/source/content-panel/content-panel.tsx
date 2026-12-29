import type { FurnitureContent } from '@volt/world';
import { Match, Switch } from 'solid-js';
import { CreditsPanel } from '../credits-panel/credits-panel.tsx';
import { GiftPanel } from '../gift-panel/gift-panel.tsx';
import { MoodLightPanel } from '../mood-light-panel/mood-light-panel.tsx';
import { NotePanel } from '../note-panel/note-panel.tsx';
import { OpenedGiftPanel } from '../opened-gift-panel/opened-gift-panel.tsx';
import type { RoomControls } from '../room-controls.ts';
import { TrophyPanel } from '../trophy-panel/trophy-panel.tsx';

interface ContentPanelProps extends Pick<RoomControls, 'building' | 'contents' | 'room' | 'view'> {
  readonly content: FurnitureContent;
  readonly canBuild: boolean;
}

type ContentOfKind<Kind extends FurnitureContent['kind']> = Extract<FurnitureContent, { readonly kind: Kind }>;

const hasKind = <Kind extends FurnitureContent['kind']>(
  content: FurnitureContent,
  kind: Kind,
): content is ContentOfKind<Kind> => content.kind === kind;

export const ContentPanel = (props: ContentPanelProps) => {
  const { close } = props.contents.contents;
  const find = <Kind extends FurnitureContent['kind']>(kind: Kind): ContentOfKind<Kind> | undefined =>
    hasKind(props.content, kind) ? props.content : undefined;
  return (
    <Switch>
      <Match when={find('note')}>
        {(note) => <NotePanel note={note()} canWrite={props.canBuild} controls={props.contents} />}
      </Match>
      <Match when={find('trophy')}>
        {(trophy) => <TrophyPanel trophy={trophy()} building={props.building} onClose={close} />}
      </Match>
      <Match when={find('moodLight')}>
        {(moodLight) => <MoodLightPanel moodLight={moodLight()} room={props.room} controls={props.contents} />}
      </Match>
      <Match when={find('credits')}>{(offer) => <CreditsPanel offer={offer()} controls={props.contents} />}</Match>
      <Match when={find('gift')}>
        {(gift) => <GiftPanel gift={gift()} controls={props.contents} loadFigureImage={props.view.loadFigureImage} />}
      </Match>
      <Match when={find('openedGift')}>
        {(gift) => <OpenedGiftPanel gift={gift()} building={props.building} onClose={close} />}
      </Match>
    </Switch>
  );
};
