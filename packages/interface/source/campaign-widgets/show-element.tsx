import type { CommunityGoal } from '@volt/world';
import { type Accessor, type Element as SolidElement, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import type { WidgetElement } from '../hotel-widget.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { WidgetHeading } from '../widget-heading/widget-heading.tsx';
import type { CampaignWidgetProps } from './campaign-widget-props.ts';
import styles from './custom-widget.module.css';
import { DailyQuestElement } from './daily-quest-element.tsx';
import { EnterRoomButton } from './enter-room-button.tsx';
import { OnlineGoal } from './online-goal.tsx';
import { OnlineMeter } from './online-meter.tsx';
import { RewardBadge } from './reward-badge.tsx';
import { WidgetTimer } from './widget-timer.tsx';
import { WidgetWords } from './widget-words.tsx';

type ElementByKind = { readonly [Shown in WidgetElement as Shown['kind']]: Shown };

type ElementViews = {
  readonly [Kind in keyof ElementByKind]: (element: ElementByKind[Kind], props: CampaignWidgetProps) => SolidElement;
};

const ShownGoal = (
  props: CampaignWidgetProps & { readonly children: (goal: Accessor<CommunityGoal>) => SolidElement },
) => {
  const { campaigns, commands } = props.controls.campaigns;
  const goal = followSource(campaigns, (source) => source.communityGoal);
  onSettled(commands.requestCommunityGoal);
  return <Show when={goal()}>{(shown) => props.children(shown)}</Show>;
};

const showWords =
  (look: 'caption' | 'text' | 'subcaption') =>
  ({ text }: { readonly text: string }, { controls, texts }: CampaignWidgetProps): SolidElement => (
    <WidgetWords look={look} words={texts.readOwn(text)} links={controls.links} />
  );

const ELEMENT_VIEWS: ElementViews = {
  title: ({ text }, { texts }) => <WidgetHeading title={texts.readOwn(text)} />,
  caption: showWords('caption'),
  subcaption: showWords('subcaption'),
  text: showWords('text'),
  spacing: () => <span class={styles['spacing']} />,
  picture: ({ path }, { controls }) => <HotelPicture class={styles['picture']} url={controls.locateImage(path)} />,
  badge: ({ badgeCode, text }, { controls, texts }) => (
    <RewardBadge badgeCode={badgeCode} text={texts.readOwn(text)} controls={controls} />
  ),
  link: ({ link, text }, { controls, texts }) => (
    <button class={styles['link']} type="button" onClick={() => controls.links.follow(link)}>
      {texts.readOwn(text)}
    </button>
  ),
  button: ({ link, text }, { controls, texts }) => (
    <LookButton look="thick" onPress={() => controls.links.follow(link)}>
      {texts.readOwn(text)}
    </LookButton>
  ),
  competitionRoom: ({ competitionCode, text }, { controls, texts }) => (
    <LookButton look="thick" onPress={() => controls.campaigns.competitionCommands.visitRandomRoom(competitionCode)}>
      {texts.readOwn(text)}
    </LookButton>
  ),
  enterRoom: (element, { controls, texts }) => (
    <EnterRoomButton {...element} controls={controls.campaigns} links={controls.links} texts={texts} />
  ),
  timer: ({ endsAt, text }, { texts }) => <WidgetTimer text={texts.readOwn(text)} endsAt={Date.parse(endsAt)} />,
  goalTimer: ({ text }, props) => (
    <ShownGoal {...props}>
      {(goal) => <WidgetTimer text={props.texts.readOwn(text)} endsAt={goal().endsAt} />}
    </ShownGoal>
  ),
  goalScore: (_element, props) => (
    <ShownGoal {...props}>
      {(goal) => <output class={styles['digits']}>{goal().total.toLocaleString()}</output>}
    </ShownGoal>
  ),
  dailyQuest: (_element, props) => <DailyQuestElement {...props} />,
  onlineGoal: (element, props) => <OnlineGoal {...props} {...element} />,
  onlineMeter: (_element, { controls }) => <OnlineMeter controls={controls} />,
};

const showKind = <Kind extends keyof ElementByKind>(
  kind: Kind,
  element: ElementByKind[Kind],
  props: CampaignWidgetProps,
): SolidElement => ELEMENT_VIEWS[kind](element, props);

export const showElement = (element: WidgetElement, props: CampaignWidgetProps): SolidElement =>
  showKind(element.kind, element, props);
