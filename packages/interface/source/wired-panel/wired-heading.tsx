import { createSignal, type Element as SolidElement, Show } from 'solid-js';
import { LinkButton } from '../link-button/link-button.tsx';
import type { BoxLink, WiredDescription } from '../wired-boxes/wired-description.ts';
import type { WiredTextKey } from '../window-text-keys/wired-text-keys.ts';
import { HolderChoice } from '../wired-fields/holder-choice.tsx';
import { HolidayBanner } from './holiday-banner.tsx';
import { splitParts, type WiredForm } from './wired-form.ts';
import styles from './wired-panel.module.css';

interface WiredHeadingProps {
  readonly form: WiredForm;
  readonly name: string;
  readonly description: WiredDescription;
  readonly menu: SolidElement;
  readonly isHoliday: boolean;
}

const LINK_TITLES: Readonly<Record<BoxLink, WiredTextKey>> = {
  snapshot: 'wiredfurni.applysnapshot',
  log: 'wiredfurni.params.write_to_logs.view',
  variable: 'wiredfurni.view_in_menu',
};

const splitName = (name: string): readonly [kind: string, title: string] => {
  const end = name.indexOf(':');
  return end < 0 ? [name, ''] : [name.slice(0, end), name.slice(end + 1).trimStart()];
};

const findLink = (form: WiredForm, link: BoxLink): (() => void) | undefined => {
  const { box } = form;
  const controls = form.controls.wired;
  if (link === 'snapshot') return () => controls.commands.applySnapshot(box.furnitureId);
  if (link === 'log') return () => controls.openMenu('logs');
  const canOpenMenu = controls.wired.canRead && splitParts(box.settings.text)[0] !== '';
  return canOpenMenu ? () => controls.openMenu(`open/variable_overview/${form.readPart(0)}`) : undefined;
};

export const WiredHeading = (props: WiredHeadingProps) => {
  const [nameBox, setNameBox] = createSignal<HTMLElement>();
  const names = () => splitName(props.name);
  return (
    <header class={styles['heading']} data-holiday={props.isHoliday ? '' : undefined}>
      <div class={styles['banner']} aria-hidden="true">
        <Show when={props.isHoliday}>
          <HolidayBanner names={nameBox()} />
        </Show>
      </div>
      <div ref={setNameBox} class={styles['names']}>
        <span class={styles['kind']}>{names()[0]}</span>
        <h3 class={styles['name']}>{names()[1]}</h3>
      </div>
      <div class={styles['tools']}>
        {props.menu}
        <Show when={props.description.holder}>{(row) => <HolderChoice form={props.form} row={row()} />}</Show>
      </div>
      <Show when={props.description.link}>
        {(link) => (
          <Show when={findLink(props.form, link())}>
            {(follow) => (
              <div class={styles['link']}>
                <LinkButton onPress={() => follow()()}>{props.form.text(LINK_TITLES[link()])}</LinkButton>
              </div>
            )}
          </Show>
        )}
      </Show>
    </header>
  );
};
