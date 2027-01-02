import { Show } from 'solid-js';
import '../window-foundation.css';
import type { Tips } from '../newcomer-controls.ts';
import type { WindowTexts } from '../window-text-provider.tsx';
import { OpenTip } from './open-tip.tsx';

interface TipLayerProps {
  readonly tips: Tips;
  readonly texts: WindowTexts;
}

export const TipLayer = (props: TipLayerProps) => (
  <Show when={props.tips.waiting()[0]} keyed>
    {(tip) => (
      <OpenTip
        landmark={tip.landmark}
        text={props.texts.get(tip.textKey) ?? tip.textKey}
        hasNext={props.tips.waiting().length > 1}
        onClose={() => props.tips.close(tip)}
      />
    )}
  </Show>
);
