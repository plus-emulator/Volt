import { createSignal, Match, Show, Switch } from 'solid-js';
import { describeAudience } from './describe-audience.ts';
import { ForumButtons, type ForumTask } from './forum-buttons.tsx';
import type { ForumPageProps } from './forums-panel-props.ts';
import { PostForm } from './post-form.tsx';
import { RulesForm } from './rules-form.tsx';
import { ThreadList } from './thread-list.tsx';

export const ForumPage = (props: ForumPageProps) => {
  const { commands, forums } = props.groups.forums;
  const [task, setTask] = createSignal<ForumTask>('reading');
  const [title, setTitle] = createSignal('');
  const [text, setText] = createSignal('');
  return (
    <>
      <ForumButtons forum={props.forum} commands={commands} task={task()} onChangeTask={setTask} />
      <Switch fallback={<ThreadList {...props} />}>
        <Match when={!props.forum.canRead}>
          <p>Only {describeAudience(props.forum.rules.readers)} can read this forum.</p>
        </Match>
        <Match when={task() === 'writing'}>
          <PostForm
            forums={forums}
            title={title()}
            text={text()}
            onTitleChange={setTitle}
            onTextChange={setText}
            onSend={() => commands.startThread(title().trim(), text().trim())}
          />
        </Match>
        <Match when={task() === 'settings'}>
          <RulesForm
            rules={props.forum.rules}
            onSave={(rules) => {
              commands.changeRules(rules);
              setTask('reading');
            }}
          />
        </Match>
      </Switch>
      <Show when={props.forum.canRead && !props.forum.canStart}>
        <p>Only {describeAudience(props.forum.rules.starters)} can start a thread.</p>
      </Show>
    </>
  );
};
