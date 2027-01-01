import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { AvatarPartsProps } from './avatar-parts.tsx';

const AvatarParts = lazy(() => import('./avatar-parts.tsx'), { export: 'AvatarParts' });

export const OpenAvatarParts = (props: AvatarPartsProps) => {
  const hasParts = followSource(props.parts, ({ entries }) => entries.length > 0);
  return (
    <LoadedPanel when={hasParts()}>
      <AvatarParts {...props} />
    </LoadedPanel>
  );
};
