import { createMemo, type Element as SolidElement, For } from 'solid-js';
import type { HotelWidget } from '../hotel-widget.ts';
import type { WidgetControls } from './campaign-widget-props.ts';
import styles from './campaign-slots.module.css';
import { showWidget } from './show-widget.tsx';

interface CampaignSlotsProps {
  readonly controls: WidgetControls;
  readonly children: SolidElement;
}

const isShownNow = ({ endsAt, startsAt }: HotelWidget): boolean => {
  const now = Date.now();
  return (startsAt === undefined || Date.parse(startsAt) <= now) && (endsAt === undefined || Date.parse(endsAt) > now);
};

export const CampaignSlots = (props: CampaignSlotsProps) => {
  const { loadSettings, loadTexts } = props.controls.campaigns;
  const settings = createMemo(() => loadSettings());
  const texts = createMemo(() => loadTexts());
  const widgets = createMemo(() => settings().widgets.filter(isShownNow));
  const showSlot = (slot: number): SolidElement => (
    <For each={widgets().filter((widget) => widget.slot === slot)}>
      {(widget) => showWidget(widget, { controls: props.controls, texts: texts() })}
    </For>
  );
  return (
    <>
      {showSlot(1)}
      <div class={styles['columns']}>
        <div class={styles['wide']}>
          {showSlot(2)}
          {props.children}
          {showSlot(4)}
        </div>
        <div class={styles['narrow']}>
          {showSlot(3)}
          {showSlot(5)}
        </div>
      </div>
      {showSlot(6)}
    </>
  );
};
