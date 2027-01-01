import type { FrameWork } from './draw-probe.ts';
import { countDroppedFrames, findPercentile } from './frame-statistics.ts';
import { canReachTarget, CLOCK_TOLERANCE, KILOBYTE, MEGABYTE, type Targets } from './targets.ts';
import type { TrialResult } from './trials.ts';

export interface Measurement {
  readonly label: string;
  readonly value: string;
  readonly hasPassed?: boolean;
}

export interface TrialReport {
  readonly name: string;
  readonly measurements: readonly Measurement[];
}

export interface Report {
  readonly device: Readonly<Record<string, string>>;
  readonly warnings: readonly string[];
  readonly targets: Targets;
  readonly trials: readonly TrialReport[];
}

const UNKNOWN = 'not told';
const NOTHING_DRAWN = 'nothing drawn';

const writeMilliseconds = (milliseconds: number): string => `${milliseconds.toFixed(1)} ms`;
const writeMegabytes = (bytes: number): string => `${(bytes / MEGABYTE).toFixed(1)} MB`;

const describeScript = (
  { drawnFrameCount, scriptMilliseconds }: TrialResult,
  targets: Targets,
): Omit<Measurement, 'label'> => {
  if (drawnFrameCount === 0) return { value: NOTHING_DRAWN };
  const share = scriptMilliseconds / drawnFrameCount;
  return { value: `${share.toFixed(2)} ms`, hasPassed: share <= targets.scriptMilliseconds };
};

const describeGrowth = ({ drawnFrameCount, grownHeapBytes, heapBytes }: TrialResult): string => {
  if (!crossOriginIsolated || heapBytes === undefined) return UNKNOWN;
  return drawnFrameCount === 0 ? NOTHING_DRAWN : `${Math.round(grownHeapBytes / drawnFrameCount / KILOBYTE)} kB`;
};

const describeFrameWork = (work: FrameWork | undefined): string => {
  if (!work) return 'none';
  const { drawingMilliseconds, frameMilliseconds, madeTextureCount, sceneMilliseconds, scriptMilliseconds } = work;
  const textures = madeTextureCount > 0 ? `, ${madeTextureCount} textures made` : '';
  return `${writeMilliseconds(frameMilliseconds)}: script ${writeMilliseconds(scriptMilliseconds)}, of it scene ${sceneMilliseconds.toFixed(1)} and drawing ${drawingMilliseconds.toFixed(1)}; ${Math.round(work.uploadedPixels / 1000)}k pixels uploaded${textures}`;
};

const describeOpening = (openingTimes: readonly number[]): string => {
  if (openingTimes.length === 0) return 'already open';
  const median = Math.round(findPercentile(openingTimes, 50));
  if (openingTimes.length === 1) return `${median} ms`;
  return `${median} ms, longest ${Math.round(Math.max(...openingTimes))} ms`;
};

export const describeTrial = (result: TrialResult, targets: Targets, displayInterval: number): TrialReport => {
  const { drawnFrameCount, frameTimes, heapBytes, longestFrame, mostDrawCalls, mostTextureBytes } = result;
  const slowFrame = findPercentile(frameTimes, 95);
  return {
    name: result.name,
    measurements: [
      { label: 'Frame time, median', value: writeMilliseconds(findPercentile(frameTimes, 50)) },
      {
        label: 'Frame time, 95%',
        value: writeMilliseconds(slowFrame),
        ...(canReachTarget(displayInterval, targets) && {
          hasPassed: slowFrame <= targets.frameMilliseconds + CLOCK_TOLERANCE,
        }),
      },
      { label: 'Frame time, 99%', value: writeMilliseconds(findPercentile(frameTimes, 99)) },
      {
        label: 'Dropped frames',
        value: `${countDroppedFrames(frameTimes, displayInterval)} of ${frameTimes.length + countDroppedFrames(frameTimes, displayInterval)}`,
      },
      { label: 'Longest frame', value: describeFrameWork(longestFrame) },
      { label: 'Frames drawn', value: String(drawnFrameCount) },
      { label: 'Script per drawn frame', ...describeScript(result, targets) },
      { label: 'Draw calls', value: String(mostDrawCalls), hasPassed: mostDrawCalls <= targets.drawCalls },
      {
        label: 'Room textures',
        value: writeMegabytes(mostTextureBytes),
        hasPassed: mostTextureBytes <= targets.textureMegabytes * MEGABYTE,
      },
      { label: 'Memory made per drawn frame', value: describeGrowth(result) },
      { label: 'JavaScript memory', value: heapBytes === undefined ? UNKNOWN : writeMegabytes(heapBytes) },
      { label: 'Room opened in', value: describeOpening(result.openingTimes) },
    ],
  };
};

export const describeTargets = ({
  device,
  drawCalls,
  frameMilliseconds,
  scriptMilliseconds,
  textureMegabytes,
}: Targets): string =>
  `Targets for a ${device}: 95% of frames within ${frameMilliseconds} ms, at most ${scriptMilliseconds} ms of script per drawn frame, ${drawCalls} draw calls and ${textureMegabytes} MB of room textures. ${CLOCK_TOLERANCE} ms extra is allowed because browsers round their clocks.`;

export const nameVerdict = (hasPassed: boolean): string => (hasPassed ? 'pass' : 'fail');

export const countFailures = ({ trials }: Report): number =>
  trials.flatMap(({ measurements }) => measurements).filter(({ hasPassed }) => hasPassed === false).length;
