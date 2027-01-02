import { For } from 'solid-js';
import type { WidgetElement } from '../hotel-widget.ts';
import type { CampaignWidgetProps } from './campaign-widget-props.ts';
import { showElement } from './show-element.tsx';
import styles from './custom-widget.module.css';

interface CustomWidgetProps extends CampaignWidgetProps {
  readonly elements: readonly WidgetElement[];
}

export const CustomWidget = (props: CustomWidgetProps) => (
  <section class={styles['widget']}>
    <For each={props.elements}>{(element) => showElement(element, props)}</For>
  </section>
);
