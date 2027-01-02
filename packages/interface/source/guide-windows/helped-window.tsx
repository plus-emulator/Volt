import type { HelpSession } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { HelpChat } from './help-chat.tsx';
import styles from './help-chat.module.css';
import { GuideHeading } from './guide-heading.tsx';

export interface TalkWindowProps {
  readonly session: HelpSession;
  readonly controls: Pick<HotelControls, 'guides' | 'player' | 'profile'>;
  readonly onReport: () => void;
}

export const HelpedWindow = (props: TalkWindowProps) => {
  const readText = useWindowTexts();
  const player = followSource(props.controls.player, ({ details }) => details);
  const openProfile = (): void => props.controls.profile.commands.open(props.session.partner.accountId);
  return (
    <div class={styles['talk']}>
      <GuideHeading name={props.session.partner.name} onOpenProfile={openProfile} onReport={props.onReport} />
      <HelpChat
        session={props.session}
        player={player()}
        commands={props.controls.guides.commands}
        advice={
          <>
            <p class={styles['advice']}>
              <ArtIcon name="help-notification" title="" />
              {readText('guide.help.requester.disclaimer')}
            </p>
            <Show when={props.session.request.kind !== 'question'}>
              <p class={styles['news']}>{readText('guide.help.request.tour.reminder')}</p>
            </Show>
          </>
        }
        hint={readText('guide.help.request.user.ongoing.input.help', { name: props.session.partner.name })}
        endTitle={readText('guide.help.request.user.ongoing.close.link')}
        onOpenProfile={openProfile}
      />
    </div>
  );
};
