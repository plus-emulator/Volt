import { createMemo, lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const MissedGiftWindow = lazy(() => import('../missed-gift-window/missed-gift-window.tsx'), {
  export: 'MissedGiftWindow',
});
const NewcomerGiftWindow = lazy(() => import('../newcomer-gift-window/newcomer-gift-window.tsx'), {
  export: 'NewcomerGiftWindow',
});
const Signpost = lazy(() => import('../signpost/signpost.tsx'), { export: 'Signpost' });
const TipLayer = lazy(() => import('../tip-layer/tip-layer.tsx'), { export: 'TipLayer' });

export interface GuidanceWindowsProps {
  readonly controls: Pick<HotelControls, 'locateImage' | 'newcomer'>;
}

export const GuidanceWindows = (props: GuidanceWindowsProps) => {
  const { commands, gifts, loadGiftTitles, loadTexts, signpost, tips } = props.controls.newcomer;
  const steps = followSource(gifts, (source) => source.steps);
  const hasMissedGifts = followSource(gifts, (source) => source.hasMissedGifts);
  const texts = createMemo(() => loadTexts(), { lazy: true });
  const titles = createMemo(() => loadGiftTitles(), { lazy: true });
  const nameProduct = (code: string, textKey: string): string =>
    (textKey === '' ? titles()(code) : texts().get(textKey)) ?? (textKey || `product_${code}_name`);
  return (
    <>
      <LoadedPanel when={steps().length > 0 && steps()} isKeyed>
        {(shown) => (
          <NewcomerGiftWindow
            steps={shown()}
            nameProduct={nameProduct}
            locateImage={props.controls.locateImage}
            commands={commands}
          />
        )}
      </LoadedPanel>
      <LoadedPanel when={hasMissedGifts()}>
        <MissedGiftWindow locateImage={props.controls.locateImage} commands={commands} />
      </LoadedPanel>
      <LoadedPanel when={tips.waiting().length > 0}>
        <TipLayer tips={tips} texts={texts()} />
      </LoadedPanel>
      <LoadedPanel when={signpost.landmark()} isKeyed>
        {(landmark) => <Signpost landmark={landmark()} onReach={() => signpost.pointAt(undefined)} />}
      </LoadedPanel>
    </>
  );
};
