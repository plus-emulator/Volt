import { createMemo, createSignal, lazy, Loading } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { TraxPack } from '../wired-controls.ts';
import type { WiredForm } from '../wired-panel/wired-form.ts';
import { PackPicture } from './pack-picture.tsx';
import styles from './trax-field.module.css';

const PackPicker = lazy(() => import('./pack-picker.tsx'), { export: 'PackPicker' });

interface PackLineProps {
  readonly form: WiredForm;
  readonly pack: number;
  readonly onChoose: (pack: number) => void;
}

export const PackLine = (props: PackLineProps) => {
  const [isPicking, setIsPicking] = createSignal(false);
  const packs = createMemo(() => props.form.controls.wired.loadTraxPacks());
  const describePack = (pack: number): TraxPack => {
    const { iconUrl, title } = packs()(pack);
    return { iconUrl, title: title || props.form.text('wiredfurni.params.trax_sound.pack_name', { id: pack }) };
  };
  return (
    <div class={styles['line']}>
      <Loading fallback={<PackPicture iconUrl="" />}>
        <PackPicture iconUrl={describePack(props.pack).iconUrl} />
      </Loading>
      <PushButton onPress={() => setIsPicking(true)}>
        {props.form.text('wiredfurni.params.trax_sound.pick_pack')}
      </PushButton>
      <LoadedPanel when={isPicking()}>
        <PackPicker
          describePack={describePack}
          wiredStyle={props.form.style}
          onChoose={props.onChoose}
          onClose={() => setIsPicking(false)}
        />
      </LoadedPanel>
    </div>
  );
};
