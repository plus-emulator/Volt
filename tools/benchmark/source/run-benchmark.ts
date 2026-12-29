import { BenchmarkStage } from './benchmark-stage.ts';
import { describeDevice, hasGraphicsCard, readGraphicsCard } from './describe-device.ts';
import { averageMiddleHalf } from './frame-statistics.ts';
import { mapInOrder } from './map-in-order.ts';
import { recordFrames, wait } from './record-frames.ts';
import { describeTrial, type Report } from './report.ts';
import { canReachTarget, chooseTargets } from './targets.ts';
import { TRIALS } from './trials.ts';

const DISPLAY_CHECK_MILLISECONDS = 1500;

const keepAwake = async (): Promise<() => void> => {
  const lock = 'wakeLock' in navigator ? await navigator.wakeLock.request('screen').catch(() => undefined) : undefined;
  return () => void lock?.release();
};

export const runBenchmark = async (container: Element, onProgress: (message: string) => void): Promise<Report> => {
  const letSleep = await keepAwake();
  let wasHidden = document.hidden;
  document.addEventListener('visibilitychange', () => {
    wasHidden = true;
  });
  onProgress('Loading');
  const stage = new BenchmarkStage(container);
  await stage.prepare();
  const displayInterval = averageMiddleHalf(await recordFrames(() => wait(DISPLAY_CHECK_MILLISECONDS)));
  const targets = chooseTargets();
  const trials = await mapInOrder(TRIALS, async ({ name, run }, position) => {
    onProgress(`${position + 1} of ${TRIALS.length}: ${name}`);
    return describeTrial({ ...(await run(stage)), name }, targets, displayInterval);
  });
  const graphicsCard = readGraphicsCard(stage.canvas.element);
  const { missingArtCount } = stage;
  stage.canvas.close();
  letSleep();
  return {
    device: describeDevice({ displayInterval, graphicsCard, targets }),
    targets,
    trials,
    warnings: [
      ...(canReachTarget(displayInterval, targets)
        ? []
        : [
            `This device showed only ${Math.round(1000 / displayInterval)} frames per second before a room was open, so the frame times cannot be judged. Turn off power saving, let the device cool down and run it again.`,
          ]),
      ...(hasGraphicsCard(graphicsCard)
        ? []
        : ['This browser draws without a graphics card, so the frame times say nothing about the device.']),
      ...(wasHidden ? ['The page was hidden during the run, so the times are wrong. Run it again.'] : []),
      ...(missingArtCount > 0
        ? [`${missingArtCount} art files are missing, so the rooms are emptier than planned.`]
        : []),
    ],
  };
};
