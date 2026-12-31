import { Portal } from '@solidjs/web';
import type { Quest } from '@volt/world';
import { Show } from 'solid-js';
import type { LinkControls } from '../link-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { ProgressControls, ProgressDescriber } from '../progress-controls.ts';
import { QuestEntry } from '../quest-entry/quest-entry.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './quest-details.module.css';

interface QuestDetailsProps {
  readonly quest: Quest;
  readonly describe: ProgressDescriber;
  readonly controls: ProgressControls;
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

export const QuestDetails = (props: QuestDetailsProps) => {
  const text = useWindowTexts();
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
              <Show when={SHOP_ACTIONS.has(props.quest.actionName)}>
                <span class={styles['link']}>
                  <LinkButton onPress={() => props.links.follow(SHOP_LINK)}>
                    {text('quests.list.opencatalog')}
                  </LinkButton>
                </span>
              </Show>
            </>
          }
        />
      </Panel>
    </Portal>
  );
};
