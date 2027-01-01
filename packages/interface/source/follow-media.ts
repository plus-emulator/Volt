import { type Accessor, createSignal } from 'solid-js';

export const followMedia = (query: string): Accessor<boolean> => {
  const media = matchMedia(query);
  const [isMatching, setIsMatching] = createSignal(media.matches);
  media.addEventListener('change', ({ matches }) => setIsMatching(matches));
  return isMatching;
};
