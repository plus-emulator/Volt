import type { GroupDraft } from '@volt/world';
import { createMemo, createSignal, type Element as SolidElement, For, Match, Switch } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { BadgeEditor } from './badge-editor.tsx';
import { GroupBanner } from './group-banner.tsx';
import { GroupColorFields } from './group-color-fields.tsx';
import { GroupIdentityFields } from './group-identity-fields.tsx';
import styles from './group-form.module.css';

interface GroupFormProps {
  readonly draft: GroupDraft;
  readonly controls: GroupControls;
  readonly children: SolidElement;
  readonly onChange: (change: Partial<GroupDraft>) => void;
}

const PAGES = [
  { name: 'details', title: 'Details' },
  { name: 'badge', title: 'Badge' },
  { name: 'colors', title: 'Colours' },
] as const;

export const GroupForm = (props: GroupFormProps) => {
  const badgeKit = createMemo(() => props.controls.loadBadgeKit());
  const [page, setPage] = createSignal<(typeof PAGES)[number]['name']>('details');
  return (
    <div class={styles['form']}>
      <GroupBanner badgeKit={badgeKit()} draft={props.draft} loadBadgeImage={props.controls.loadBadgeImage} />
      <div class={styles['tabs']}>
        <For each={PAGES}>
          {({ name, title }) => (
            <PushButton isPressed={page() === name} onPress={() => setPage(name)}>
              {title}
            </PushButton>
          )}
        </For>
      </div>
      <div class={styles['fields']}>
        <Switch>
          <Match when={page() === 'details'}>
            <GroupIdentityFields draft={props.draft} onChange={props.onChange} />
            {props.children}
          </Match>
          <Match when={page() === 'badge'}>
            <BadgeEditor
              badgeKit={badgeKit()}
              pieces={props.draft.badgePieces}
              loadBadgeImage={props.controls.loadBadgeImage}
              onChange={(badgePieces) => props.onChange({ badgePieces })}
            />
          </Match>
          <Match when={page() === 'colors'}>
            <GroupColorFields badgeKit={badgeKit()} draft={props.draft} onChange={props.onChange} />
          </Match>
        </Switch>
      </div>
    </div>
  );
};
