import type { FriendNews } from '@volt/world';
import { createMemo, For } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './friend-news-list.module.css';

interface FriendNewsListProps {
  readonly news: readonly FriendNews[];
  readonly controls: Pick<HotelControls, 'badges' | 'progress'>;
}

const NEWS_TEXTS = {
  eventStarted: 'friendbar.notify.event',
  achieved: 'friendbar.notify.achievement',
  questFinished: 'friendbar.notify.quest',
} as const satisfies Readonly<Record<FriendNews['kind'], string>>;

export const FriendNewsList = (props: FriendNewsListProps) => {
  const readText = useWindowTexts();
  const { badges, progress } = props.controls;
  const nameSubject = async ({ kind, subject }: FriendNews): Promise<string> => {
    if (kind === 'achieved') return (await badges.loadAchievementDescriber())(subject).title;
    if (kind === 'questFinished') return (await progress.loadQuestDescriber())(`quests.${subject}`).title;
    return subject;
  };
  const lines = createMemo(() =>
    Promise.all(props.news.map(async (news) => ({ kind: news.kind, name: await nameSubject(news) }))),
  );
  return (
    <dl class={styles['news']}>
      <For each={lines()}>
        {({ kind, name }) => (
          <div>
            <dt>{readText(NEWS_TEXTS[kind])}</dt>
            <dd class={styles['name']}>{name}</dd>
          </div>
        )}
      </For>
    </dl>
  );
};
