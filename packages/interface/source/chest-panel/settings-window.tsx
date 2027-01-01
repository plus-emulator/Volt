import type { ChestDisplay } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import { WiredFormWindow } from '../wired-form-window/wired-form-window.tsx';
import { AccessFields } from './access-fields.tsx';
import { AppearanceFields } from './appearance-fields.tsx';
import type { ChestWindowProps } from './chest-window-props.ts';
import { closeOnNews, isSaved } from './close-on-news.ts';
import { NameFields } from './name-fields.tsx';
import { WiredUpgrade } from './wired-upgrade.tsx';
import { WiredUpgradeWindow } from './wired-upgrade-window.tsx';

const WIDTH = 300;

export const SettingsWindow = (props: ChestWindowProps) => {
  const readText = useWindowTexts();
  const [changes, setChanges] = createSignal<Partial<ChestDisplay>>({});
  const [isUpgrading, setIsUpgrading] = createSignal(false);
  const draft = (): ChestDisplay => ({ ...props.settings, ...changes() });
  const closeAfter = closeOnNews(
    props.controls.wiredChests,
    (news) => isSaved(news, props.chest, 'settings'),
    () => props.onClose(),
  );
  const change = (wanted: Partial<ChestDisplay>): void => {
    setChanges((previous) => ({ ...previous, ...wanted }));
  };
  const save = (isWired: boolean): void =>
    closeAfter(() =>
      props.controls.wiredChests.commands.changeSettings(props.chest.furnitureId, { ...draft(), isWired }),
    );
  return (
    <>
      <WiredFormWindow
        title={readText('wiredchests.settings.title', { chest_type: props.typeName })}
        width={WIDTH}
        canSave={props.rights.canManage}
        onSave={() => save(props.settings.isWired)}
        onClose={props.onClose}
      >
        <AccessFields settings={draft()} onChange={change} />
        <NameFields settings={draft()} onChange={change} />
        <AppearanceFields settings={draft()} hasPreview={props.chest.kind === 'furniture'} onChange={change} />
        <WiredUpgrade
          isWired={props.settings.isWired}
          iconUrl={props.controls.locateImage('catalogue/icon_80.png')}
          onOpen={() => setIsUpgrading(true)}
        />
      </WiredFormWindow>
      <Show when={isUpgrading()}>
        <WiredUpgradeWindow {...props} onBuy={() => save(true)} onClose={() => setIsUpgrading(false)} />
      </Show>
    </>
  );
};
