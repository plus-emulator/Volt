import { type Guard, isListOf, isOneOf, isTrueOrFalse, type NewsKind, type PluginStorage } from '@volt/plugin-api';
import { type Accessor, createSignal } from 'solid-js';
import { MOMENTS, type MomentChoice } from './find-moments.ts';

interface KeptChoice<Value> {
  readonly key: string;
  readonly isValue: Guard<Value>;
  readonly initial: Value;
}

export const NEWS_KINDS: readonly NewsKind[] = ['promotions', 'bonusRare'];

const keepChoice = <Value extends string | object | boolean>(
  storage: PluginStorage,
  { initial, isValue, key }: KeptChoice<Value>,
): readonly [Accessor<Value>, (value: Value) => void] => {
  const [value, setValue] = createSignal<{ readonly chosen: Value }>({ chosen: storage.read(key, isValue) ?? initial });
  const choose = (chosen: Value): void => {
    setValue({ chosen });
    storage.write(key, chosen);
  };
  return [() => value().chosen, choose];
};

export const createSceneChoices = (storage: PluginStorage) => {
  const [hasChosenScene, chooseScene] = keepChoice(storage, {
    key: 'isInteractive',
    isValue: isTrueOrFalse,
    initial: true,
  });
  const [moment, chooseMoment] = keepChoice<MomentChoice>(storage, {
    key: 'moment',
    isValue: isOneOf<MomentChoice>('auto', ...MOMENTS),
    initial: 'auto',
  });
  const [hiddenNews, hideNews] = keepChoice<readonly NewsKind[]>(storage, {
    key: 'hiddenNews',
    isValue: isListOf(isOneOf(...NEWS_KINDS), NEWS_KINDS.length),
    initial: [],
  });
  const showNews = (kind: NewsKind, isShown: boolean): void => {
    const others = hiddenNews().filter((hidden) => hidden !== kind);
    hideNews(isShown ? others : [...others, kind]);
  };
  return { hasChosenScene, chooseScene, moment, chooseMoment, hiddenNews, showNews };
};
