import type { NewcomerGiftStep } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import type { NewcomerControls } from '../newcomer-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { NewcomerGiftChoice } from './newcomer-gift-choice.tsx';
import { WelcomeBanner } from '../welcome-banner/welcome-banner.tsx';
import styles from './newcomer-gift-window.module.css';

interface NewcomerGiftWindowProps {
  readonly steps: readonly NewcomerGiftStep[];
  readonly nameProduct: (code: string, textKey: string) => string;
  readonly locateImage: (path: string) => string;
  readonly commands: Pick<NewcomerControls['commands'], 'putOffGifts' | 'takeGifts'>;
}

const GIFT_RULES: WindowRules = { size: [487, 287], place: 'center' };

export const NewcomerGiftWindow = (props: NewcomerGiftWindowProps) => {
  const readText = useWindowTexts();
  const [choices, setChoices] = createSignal<readonly number[]>([]);
  const step = () => props.steps[choices().length];
  const title = () => {
    const ownTitle = readText('nux.gift.selection.title');
    return props.steps.length > 1 ? `${ownTitle} ${choices().length + 1}/${props.steps.length}` : ownTitle;
  };
  const choose = (gift: number): void => {
    const chosen = [...choices(), gift];
    if (chosen.length < props.steps.length) setChoices(chosen);
    else props.commands.takeGifts(chosen);
  };
  return (
    <Panel title={title()} rules={GIFT_RULES} onClose={props.commands.putOffGifts}>
      <div>
        <WelcomeBanner picture={props.locateImage('nux/nux_present.png')}>
          {readText('nux.gift.selection.choose.one')}
        </WelcomeBanner>
        <Show when={step()}>
          {(shown) => (
            <div class={styles['gifts']}>
              <For each={shown().gifts}>
                {(gift, index) => (
                  <NewcomerGiftChoice
                    title={gift.products
                      .map(({ code, textKey }) => props.nameProduct(code, textKey))
                      .join(decodeURIComponent(readText('nux.gift.selection.separator')))}
                    picture={props.locateImage(gift.picture)}
                    onTake={() => choose(index())}
                  />
                )}
              </For>
            </div>
          )}
        </Show>
      </div>
    </Panel>
  );
};
