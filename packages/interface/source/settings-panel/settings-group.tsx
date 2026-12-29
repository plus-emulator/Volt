import type { Element as SolidElement } from 'solid-js';
import styles from './settings-group.module.css';

interface SettingsGroupProps {
  readonly title: string;
  readonly children: SolidElement;
}

export const SettingsGroup = (props: SettingsGroupProps) => (
  <fieldset class={styles['group']}>
    <legend class={styles['title']}>{props.title}</legend>
    {props.children}
  </fieldset>
);
