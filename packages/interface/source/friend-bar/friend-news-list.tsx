import type { FriendNews } from '@volt/world';
import { createMemo, For } from 'solid-js';
import type { ProgressControls } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './friend-news-list.module.css';

interface FriendNewsListProps {
  readonly news: readonly FriendNews[];
  readonly progress: ProgressControls;
}

const NEWS_TEXTS = {
  eventStarted: 'friendbar.notify.event',
  achieved: 'friendbar.notify.achievement',
  questFinished: 'friendbar.notify.quest',
} as const satisfies Readonly<Record<FriendNews['kind'], string>>;

export const FriendNewsList = (props: FriendNewsListProps) => {
  const readText = useWindowTexts();
  const nameSubject = async ({ kind, subject }: FriendNews): Promise<string> => {
    if (kind === 'achieved') return (await props.progress.badges.loadAchievementDescriber())(subject).title;
    if (kind === 'questFinished') return (await props.progress.loadQuestDescriber())(`quests.${subject}`).title;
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
