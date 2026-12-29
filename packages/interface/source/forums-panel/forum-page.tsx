import { createSignal, Match, Show, Switch } from 'solid-js';
import { describeAudience } from './describe-audience.ts';
import { ForumButtons } from './forum-buttons.tsx';
import { ForumHeading } from './forum-heading.tsx';
import type { ForumPageProps } from './forums-panel-props.ts';
import { MessageForm } from './message-form.tsx';
import { RulesForm } from './rules-form.tsx';
import { SettingsButton } from './settings-button.tsx';
import { ThreadList } from './thread-list.tsx';

type ForumTask = 'reading' | 'writing' | 'settings';

export const ForumPage = (props: ForumPageProps) => {
  const { commands, forums } = props.groups.forums;
  const [task, setTask] = createSignal<ForumTask>('reading');
  const [title, setTitle] = createSignal('');
  const [text, setText] = createSignal('');
  const change = (next: ForumTask) => (): void => {
    setTask(next);
  };
  return (
    <>
      <ForumHeading {...props}>
        <Show when={props.forum.canChangeRules}>
          <SettingsButton onPress={change('settings')} />
        </Show>
      </ForumHeading>
      <Switch>
        <Match when={task() === 'reading'}>
          <Show
            when={props.forum.canRead}
            fallback={<p>Only {describeAudience(props.forum.rules.readers)} can read this forum.</p>}
          >
            <ThreadList {...props} />
          </Show>
          <ForumButtons {...props} onStartThread={change('writing')} />
        </Match>
        <Match when={task() === 'writing'}>
          <MessageForm
            forums={forums}
            title={title()}
            text={text()}
            onTitleChange={setTitle}
            onTextChange={setText}
            onSend={() => commands.startThread(title().trim(), text().trim())}
            onCancel={change('reading')}
          />
        </Match>
        <Match when={task() === 'settings'}>
          <RulesForm rules={props.forum.rules} onSave={commands.changeRules} onLeave={change('reading')} />
        </Match>
      </Switch>
    </>
  );
};
