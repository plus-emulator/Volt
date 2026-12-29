import type { ShownPicture as Shown } from '@volt/world';
import { createEffect, createSignal, Match, Show, Switch } from 'solid-js';
import { PictureBar } from './picture-bar.tsx';
import { PictureHeart, PictureHearts } from './picture-hearts.tsx';
import { PictureLevel } from './picture-level.tsx';
import { findPictureColor } from './picture-look.ts';
import { PictureNumber } from './picture-number.tsx';
import styles from './variable-pictures.module.css';

interface ShownPictureProps {
  readonly shown: Shown;
  readonly isPointedAt: boolean;
  readonly locateArt: (name: string) => string;
}

const HEART = 11;
const HEARTS = 12;
const LEVELS = [20, 21];
const NUMBERS = [200, 201];

const followNews = (shown: () => Shown) => {
  const [isNews, setIsNews] = createSignal(false);
  createEffect(
    () => shown().shownUntil,
    (shownUntil) => {
      const remaining = shownUntil - performance.now();
      setIsNews(remaining > 0);
      if (remaining <= 0) return undefined;
      const timer = setTimeout(() => setIsNews(false), remaining);
      return () => clearTimeout(timer);
    },
  );
  return isNews;
};

export const ShownPicture = (props: ShownPictureProps) => {
  const isNews = followNews(() => props.shown);
  const picture = () => props.shown.picture;
  const isShown = (): boolean =>
    picture().moment === 'always' || isNews() || (picture().isShownWhenPointedAt && props.isPointedAt);
  const isOneOf = (shapes: readonly number[]): boolean => shapes.includes(picture().shape);
  const icon = () => picture().options.get('icon');
  const locateIcon = (): string => props.locateArt(`icon_${icon()?.replaceAll('.', '_')}`);
  const side = (): string => picture().options.get('icon_alignment') ?? 'left';
  return (
    <div
      class={[styles['picture'], isOneOf(NUMBERS) && styles['spaced'], !isShown() && styles['hidden']]}
      style={{ '--picture-color': findPictureColor(props.shown) }}
    >
      <Show when={icon() && side() !== 'right'}>
        <img class={styles['icon']} src={locateIcon()} alt="" />
      </Show>
      <Switch fallback={<PictureBar shown={props.shown} shape={picture().shape} />}>
        <Match when={isOneOf(NUMBERS)}>
          <PictureNumber shown={props.shown} locateArt={props.locateArt} />
        </Match>
        <Match when={isOneOf(LEVELS)}>
          <PictureLevel shown={props.shown} />
        </Match>
        <Match when={picture().shape === HEARTS}>
          <PictureHearts shown={props.shown} locateArt={props.locateArt} />
        </Match>
        <Match when={picture().shape === HEART}>
          <PictureHeart shown={props.shown} locateArt={props.locateArt} />
        </Match>
      </Switch>
      <Show when={icon() && side() !== 'left'}>
        <img class={styles['icon']} src={locateIcon()} alt="" />
      </Show>
    </div>
  );
};
