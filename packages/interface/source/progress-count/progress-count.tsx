import type { Progress } from '@volt/world';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followReadyCount } from '../follow-ready-count.ts';

interface ProgressCountProps {
  readonly progress: Progress;
}

export const ProgressCount = (props: ProgressCountProps) => {
  const readyCount = followReadyCount(props.progress);
  return <CountBadge count={readyCount()} label="rewards to claim" />;
};
