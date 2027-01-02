import type { HelpLine, HelpSession, PlayerDetails } from '@volt/world';
import { createMemo, createSignal, type Element as SolidElement, Match, Show, Switch } from 'solid-js';
import { ConversationClock, createConversationClock } from '../conversation-panel/conversation-clock.ts';
import { ConversationBubble, type Speaker } from '../conversation-panel/conversation-bubble.tsx';
import { useEtchedField } from '../etched-field/use-etched-field.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { GuideControls } from '../guide-controls.ts';
import styles from './help-chat.module.css';

interface HelpChatProps {
  readonly session: HelpSession;
  readonly player: PlayerDetails | undefined;
  readonly commands: GuideControls['commands'];
  readonly advice?: SolidElement;
  readonly hint: string;
  readonly endTitle: string;
  readonly onOpenProfile: () => void;
}

const LIKELY_LINE_HEIGHT = 40;
const LONGEST_MESSAGE = 150;

const NEWS = {
  invitationSent: 'guide.help.request.guide.ongoing.error.invite.success',
  invitationFailed: 'guide.help.request.guide.ongoing.error.invite.failed',
  askerOutside: 'guide.help.request.guide.ongoing.user.not.in.room.error',
} as const;

const isContinuing = (line: HelpLine | undefined, earlier: HelpLine | undefined): boolean =>
  line?.kind === 'speech' && earlier?.kind === 'speech' && line.line.isOwn === earlier.line.isOwn;

interface ChatLineProps extends HelpChatProps {
  readonly said: HelpLine;
  readonly position: number;
}

const LineText = (props: ChatLineProps) => {
  const readText = useWindowTexts();
  const name = () => props.session.partner.name;
  const invitation = () => (props.said.kind === 'invitation' ? props.said : undefined);
  const news = () =>
    props.said.kind === 'speech' || props.said.kind === 'invitation' ? undefined : NEWS[props.said.kind];
  return (
    <Switch fallback={props.said.line.text}>
      <Match when={invitation()}>
        {(invited) => (
          <LinkButton onPress={() => props.commands.visitGuide(invited().roomId)}>
            {readText('guide.help.request.user.ongoing.visit.guide.request.message', {
              name: name(),
              roomname: invited().roomName,
            })}
          </LinkButton>
        )}
      </Match>
      <Match when={news()}>{(key) => readText(key(), { name: name() })}</Match>
    </Switch>
  );
};

const ChatLine = (props: ChatLineProps) => {
  const speakers = createMemo(
    (): Readonly<Record<'own' | 'partner', Speaker>> => ({
      own: { name: props.player?.name ?? '', figure: props.player?.figure ?? '' },
      partner: {
        name: props.session.partner.name,
        figure: props.session.partner.figure,
        openProfile: props.onOpenProfile,
      },
    }),
  );
  const findNeighbour = (distance: number) => props.session.lines[props.position + distance];
  return (
    <ConversationBubble
      line={props.said.line}
      speaker={props.said.line.isOwn ? speakers().own : speakers().partner}
      isContinued={isContinuing(props.said, findNeighbour(-1))}
      hasContinuation={isContinuing(findNeighbour(1), props.said)}
    >
      <LineText {...props} />
    </ConversationBubble>
  );
};

const ChatLines = (props: HelpChatProps) => {
  const readText = useWindowTexts();
  const lines = () => props.session.lines;
  return (
    <div class={[styles['lines'], scrollStyles['thin']]}>
      <VirtualList
        count={lines().length + 2}
        isFollowingEnd
        likelyRowHeight={LIKELY_LINE_HEIGHT}
        isLastRowOwn={false}
        keyOf={(position) => lines()[position - 1] ?? position}
      >
        {(position) => (
          <Show
            when={lines()[position - 1]}
            fallback={
              position === 0 ? (
                <>{props.advice}</>
              ) : (
                <p class={styles['typing']}>{props.session.isPartnerTyping && readText('guide.help.common.typing')}</p>
              )
            }
          >
            {(said) => <ChatLine {...props} said={said()} position={position - 1} />}
          </Show>
        )}
      </VirtualList>
    </div>
  );
};

export const HelpChat = (props: HelpChatProps) => {
  const fieldLook = useEtchedField();
  const [text, setText] = createSignal('');
  const write = (written: string): void => {
    if ((written === '') !== (text() === '')) props.commands.showTyping(written !== '');
    setText(written);
  };
  const send = (): void => {
    const message = text().trim();
    if (message !== '') props.commands.say(message);
    write('');
  };
  return (
    <ConversationClock value={createConversationClock()}>
      <ChatLines {...props} />
      <div class={styles['talking']}>
        <div class={[styles['entry'], fieldLook]}>
          <TextField
            type="text"
            label={props.hint}
            text={text()}
            longestText={LONGEST_MESSAGE}
            onInput={write}
            onEnter={send}
          />
        </div>
        <LinkButton onPress={props.commands.end}>{props.endTitle}</LinkButton>
      </div>
    </ConversationClock>
  );
};
