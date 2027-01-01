import { Portal } from '@solidjs/web';
import type { Quest } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import type { LinkControls } from '../link-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { ProgressDescriber } from '../progress-controls.ts';
import { QuestEntry } from '../quest-entry/quest-entry.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './quest-details.module.css';

interface QuestDetailsProps {
  readonly quest: Quest;
  readonly describe: ProgressDescriber;
  readonly controls: HotelControls;
  readonly links: LinkControls;
  readonly onClose: () => void;
}

const DETAILS_RULES: WindowRules = { size: [493, 'auto'], place: 'center', margins: [44, 11, 12] };
const SHOP_LINK = 'catalog/open';
const SHOP_ACTIONS: ReadonlySet<string> = new Set([
  'PLACE_ITEM',
  'PLACE_FLOOR',
  'PLACE_WALLPAPER',
  'PET_DRINK',
  'PET_EAT',
]);

interface QuestLink {
  readonly titleKey: WindowTextKey;
  readonly address: string;
}

const findQuestLink = ({ actionName, category, name }: Quest, describe: ProgressDescriber): QuestLink | undefined => {
  if (SHOP_ACTIONS.has(actionName)) return { titleKey: 'quests.list.opencatalog', address: SHOP_LINK };
  const categoryTag = describe(`quests.${category}`).searchTag;
  const searchTag = describe(`quests.${category}.${name}`).searchTag || categoryTag;
  return categoryTag ? { titleKey: 'quests.list.opennavigator', address: `navigator/tag/${searchTag}` } : undefined;
};

export const QuestDetails = (props: QuestDetailsProps) => {
  const text = useWindowTexts();
  const link = createMemo(() => findQuestLink(props.quest, props.describe));
  return (
    <Portal>
      <Panel title={text('quests.details.caption')} rules={DETAILS_RULES} onClose={props.onClose}>
        <QuestEntry
          categoryName={props.quest.category}
          quest={props.quest}
          describe={props.describe}
          controls={props.controls}
          details={
            <>
              <p class={styles['hint']}>{props.describe(`quests.${props.quest.category}.${props.quest.name}`).hint}</p>
              <Show when={link()}>
                {(shown) => (
                  <span class={styles['link']}>
                    <LinkButton onPress={() => props.links.follow(shown().address)}>
                      {text(shown().titleKey)}
                    </LinkButton>
                  </span>
                )}
              </Show>
            </>
          }
        />
      </Panel>
    </Portal>
  );
};
