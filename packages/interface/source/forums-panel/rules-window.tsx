import type { ForumRules } from '@volt/world';
import { createSignal } from 'solid-js';
import type { Place } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { fitRules } from './fit-rules.ts';
import { ForumButtons } from './forum-buttons.tsx';
import type { OpenForumProps } from './forums-panel-props.ts';
import { RulesFields } from './rules-fields.tsx';
import styles from './rules-window.module.css';
import { SideWindow } from './side-window.tsx';

interface RulesWindowProps extends OpenForumProps {
  readonly place: Place;
  readonly onClose: () => void;
}

export const RulesWindow = (props: RulesWindowProps) => {
  const readText = useWindowTexts();
  const [rules, setRules] = createSignal(() => fitRules(props.forum.rules));
  const change = (changed: Partial<ForumRules>): void => {
    setRules((current) => fitRules({ ...current, ...changed }));
  };
  const save = (): void => {
    props.controls.groups.forums.commands.changeRules(props.forum.groupId, rules());
    props.onClose();
  };
  return (
    <SideWindow
      {...props}
      title={readText('groupforum.settings.window_title')}
      size={[350, 545]}
      resize={{ height: [455] }}
    >
      <RulesFields rules={rules()} onChange={change} />
      <div class={styles['buttons']}>
        <ForumButtons
          cancelTitle={readText('groupforum.settings.cancel')}
          sendTitle={readText('groupforum.settings.ok')}
          canSend
          onCancel={props.onClose}
          onSend={save}
        />
      </div>
    </SideWindow>
  );
};
