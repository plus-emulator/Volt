import type { Camera, Price } from '@volt/world';
import { createSignal, onCleanup } from 'solid-js';
import type { CameraControls } from '../camera-controls.ts';
import { createConfirmation } from '../create-confirmation.ts';
import { findPointsName } from '../currency.ts';
import { followSource } from '../follow-source.ts';
import { SECONDS_PER_MINUTE } from '../write-duration.ts';
import type { TextReader } from '../window-texts.tsx';

const SILENCE_NOTICE = 'The hotel did not answer. Look in your inventory before you try again.';
const PRINT_REFUSED =
  'The hotel did not finish this photo. Wait a few seconds before you try again. There is also a limit for each day.';
const PUBLISHING_REFUSED = 'The hotel did not publish this photo.';

const followAnswers = (camera: Camera, readText: TextReader) => {
  const confirmation = createConfirmation(SILENCE_NOTICE);
  const [alert, setAlert] = createSignal('');
  const [hasFailed, setHasFailed] = createSignal(false);
  const [posterCount, setPosterCount] = createSignal(0);
  const [isPublished, setIsPublished] = createSignal(false);
  const refusePublishing = (secondsToWait: number): void => {
    const minutes = Math.floor(secondsToWait / SECONDS_PER_MINUTE) + 1;
    setAlert(secondsToWait > 0 ? readText('camera.publish.wait', { minutes }) : PUBLISHING_REFUSED);
    confirmation.settle('');
  };
  onCleanup(
    camera.subscribe((change) => {
      if (change.kind === 'refused') {
        setHasFailed(true);
        setAlert(PRINT_REFUSED);
      }
      if (change.kind === 'posterBought') {
        setPosterCount((count) => count + 1);
        confirmation.settle(readText('camera.purchase.successful'));
      }
      if (change.kind === 'posterRefused') confirmation.settle('');
      if (change.kind === 'publishingRefused') refusePublishing(change.secondsToWait);
      if (change.kind === 'published') {
        setIsPublished(true);
        confirmation.settle(readText('camera.publish.successful'));
      }
    }),
  );
  return { alert, confirmation, forgetAlert: () => setAlert(''), hasFailed, isPublished, posterCount };
};

export const createPhotoOrder = ({ camera, commands, purse }: CameraControls, readText: TextReader) => {
  const print = followSource(camera, (source) => source.print);
  const { confirmation, ...answers } = followAnswers(camera, readText);
  const [hasOrdered, setHasOrdered] = createSignal(false);
  const [shortCurrency, setShortCurrency] = createSignal('');
  const isWaiting = () => confirmation.stage() === 'waiting';
  const send = (price: Price, order: (printId: string) => void): void => {
    const { print: shown } = camera;
    const shortage = purse.findShortage(price);
    if (shortage) setShortCurrency(shortage === 'credits' ? shortage : findPointsName(price.pointsType));
    if (shortage || !shown) return;
    setHasOrdered(true);
    confirmation.send(() => order(shown.id));
  };
  const describeState = (): string => {
    if (answers.hasFailed()) return '';
    if (isWaiting() || !print()) return readText('camera.purchase.pleasewait');
    return confirmation.notice() || readText('camera.confirm_phase.info');
  };
  return {
    ...answers,
    canOrder: () => print() !== undefined && !isWaiting(),
    describeState,
    hasOrdered,
    print,
    shortage: { shortCurrency, dismissShortage: () => setShortCurrency('') },
    buy: (price: Price) => send(price, commands.buyPoster),
    publish: (price: Price) => send(price, commands.publish),
  };
};

export type PhotoOrder = ReturnType<typeof createPhotoOrder>;
