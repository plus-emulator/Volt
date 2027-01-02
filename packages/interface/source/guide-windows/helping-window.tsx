import { createSignal, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { HelpChat } from './help-chat.tsx';
import styles from './help-chat.module.css';
import type { TalkWindowProps } from './helped-window.tsx';

export const HelpingWindow = (props: TalkWindowProps) => {
  const readText = useWindowTexts();
  const { commands } = props.controls.guides;
  const player = followSource(props.controls.player, ({ details }) => details);
  const name = () => props.session.partner.name;
  const [hasOfferedVisit, setHasOfferedVisit] = createSignal(false);
  return (
    <div class={styles['talk']}>
      <div class={styles['tools']}>
        <span data-label={readText('guide.help.request.guide.ongoing.visit.button.tooltip')}>
          <LookButton look="etched-flat" onPress={commands.visitAsker}>
            {readText('guide.help.request.guide.ongoing.visit.button')}
          </LookButton>
        </span>
        <span data-label={readText('guide.help.request.guide.ongoing.invite.button.tooltip')}>
          <LookButton look="etched-flat" onPress={commands.inviteAsker}>
            {readText('guide.help.request.guide.ongoing.invite.button')}
          </LookButton>
        </span>
        <span class={styles['report']} data-label={readText('guide.help.common.report.link.tooltip')}>
          <LinkButton onPress={props.onReport}>{readText('guide.help.common.report.link')}</LinkButton>
        </span>
      </div>
      <HelpChat
        session={props.session}
        player={player()}
        commands={commands}
        hint={readText('guide.help.request.guide.ongoing.input.empty', { name: name() })}
        endTitle={readText('guide.help.request.guide.ongoing.close.link')}
        onOpenProfile={() => props.controls.profile.commands.open(props.session.partner.accountId)}
      />
      <Show when={props.session.request.kind !== 'question' && !hasOfferedVisit()}>
        <ConfirmationCard
          question={readText('guide.help.request.join.room.title')}
          consequence={readText('guide.help.request.join.room.summary', { name: name() })}
          confirmTitle={readText('generic.ok')}
          onConfirm={commands.visitAsker}
          onClose={() => setHasOfferedVisit(true)}
        />
      </Show>
    </div>
  );
};
