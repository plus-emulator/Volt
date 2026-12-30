import type { ForumListName } from '@volt/world';
import { createEffect, createMemo, createSignal, For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { PageTurner } from '../page-turner/page-turner.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { Well } from '../well/well.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ForumRow } from './forum-row.tsx';
import styles from './forums-panel.module.css';

interface ForumBrowserProps {
  readonly groups: GroupControls;
}

const LIST_NUMBERS = { own: 2, active: 0, popular: 1 } as const;
const LIST_NAMES: readonly ForumListName[] = ['own', 'active', 'popular'];
const EMPTY_TEXTS: Readonly<Record<ForumListName, string>> = {
  own: 'None of your groups has a forum. The owner of a group can buy one in the shop.',
  active: 'Nobody wrote in a public forum this week.',
  popular: 'Nobody read a public forum this week.',
};

export const ForumBrowser = (props: ForumBrowserProps) => {
  const readText = useWindowTexts();
  const { commands, forums } = props.groups.forums;
  const [list, setList] = createSignal<ForumListName>(forums.page?.list ?? 'own');
  const page = followSource(forums, (source) => source.page);
  const shownPage = () => (page()?.list === list() ? page() : undefined);
  const unreadForums = () => shownPage()?.forums.filter(({ unreadCount }) => unreadCount > 0) ?? [];

  const tabs = createMemo(() =>
    LIST_NAMES.map((name) => ({ value: name, title: readText(`groupforum.view.forums_list.${LIST_NUMBERS[name]}`) })),
  );

  createEffect(list, (wanted) => commands.requestList(wanted, 0));

  return (
    <>
      <TabBar tabs={tabs()} chosen={list()} onChoose={setList} />
      <p>{readText(`groupforum.view.forums_description.${LIST_NUMBERS[list()]}`)}</p>
      <Show when={shownPage()} fallback={<p>{readText('generic.loading')}</p>}>
        {(shown) => (
          <>
            <div class={styles['list']}>
              <Well>
                <ul class={styles['rows']}>
                  <For each={shown().forums} fallback={<li class={styles['empty']}>{EMPTY_TEXTS[list()]}</li>}>
                    {(forum) => <ForumRow forum={forum} groups={props.groups} />}
                  </For>
                </ul>
              </Well>
            </div>
            <PageTurner
              pageNumber={shown().pageNumber}
              pageCount={shown().pageCount}
              onTurn={(pageNumber) => commands.requestList(list(), pageNumber)}
            />
          </>
        )}
      </Show>
      <Show when={list() === 'own' && unreadForums().length > 0}>
        <div class={styles['buttons']}>
          <PushButton onPress={() => commands.markRead(unreadForums())}>
            {readText('groupforum.view.mark_read')}
          </PushButton>
        </div>
      </Show>
    </>
  );
};
