import type { Forum } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { createMessageDraft } from './create-message-draft.ts';
import { ForumContent } from './forum-content.tsx';
import { ForumHeading } from './forum-heading.tsx';
import { ForumList } from './forum-list.tsx';
import type { ForumsPanelProps } from './forums-panel-props.ts';
import { Shortcuts } from './shortcuts.tsx';

interface ForumBrowserProps extends ForumsPanelProps {
  readonly forum: Forum | undefined;
  readonly draft: ReturnType<typeof createMessageDraft>;
  readonly onWrite: () => void;
  readonly onChangeRules: () => void;
}

export const ForumBrowser = (props: ForumBrowserProps) => {
  const { forums, forumWindow } = props.controls.groups.forums;
  const page = followSource(forums, (source) => source.page);
  const list = () => page()?.list ?? 'own';
  return (
    <>
      <ForumHeading
        forum={props.forum}
        list={list()}
        onOpenGroup={props.controls.groups.windows.open}
        onChangeRules={props.onChangeRules}
      />
      <Shortcuts forums={forums} onBrowse={forumWindow.browse} />
      <Show when={props.forum} fallback={<ForumList {...props} page={page()} list={list()} />}>
        {(shown) => <ForumContent {...props} forum={shown()} />}
      </Show>
    </>
  );
};
