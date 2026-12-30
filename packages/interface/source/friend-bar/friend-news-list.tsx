import type { FriendNews } from '@volt/world';
import { createMemo, For } from 'solid-js';
import type { ProgressControls } from '../progress-controls.ts';
import styles from './friend-news-list.module.css';

interface FriendNewsListProps {
  readonly news: readonly FriendNews[];
  readonly progress: ProgressControls;
}

const NEWS_TITLES: Readonly<Record<FriendNews['kind'], string>> = {
  eventStarted: 'Started an event',
  achieved: 'Reached an achievement',
  questFinished: 'Finished a quest',
};

export const FriendNewsList = (props: FriendNewsListProps) => {
  const nameSubject = async ({ kind, subject }: FriendNews): Promise<string> => {
    if (kind === 'achieved') return (await props.progress.badges.loadAchievementDescriber())(subject).title;
    if (kind === 'questFinished') return (await props.progress.loadQuestDescriber())(`quests.${subject}`).title;
    return subject;
  };
  const lines = createMemo(() =>
    Promise.all(props.news.map(async (news) => ({ title: NEWS_TITLES[news.kind], name: await nameSubject(news) }))),
  );
  return (
    <dl class={styles['news']}>
      <For each={lines()}>
        {({ name, title }) => (
          <div>
            <dt>{title}</dt>
            <dd class={styles['name']}>{name}</dd>
          </div>
        )}
      </For>
    </dl>
  );
};
