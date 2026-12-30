import {
  encodeBuyPoster,
  encodeOpenCamera,
  encodePublishPrint,
  encodeRequestPhoto,
  encodeSaveRoomPicture,
} from '@volt/protocol';
import {
  type Camera,
  PHOTO_SIZE,
  type PhotoRequest,
  type PrintOrder,
  ROOM_PICTURE_SIZE,
  type Viewpoint,
} from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const REQUEST_VERSION = 1;
const REPLY_TIMEOUT_MILLISECONDS = 30_000;
const PRICES_ONLY = '';
const ORIGIN = { locationX: 0, locationY: 0, locationZ: 0 };

const writeViewport = (viewpoint: Viewpoint, cropSize: number) => ({
  ...viewpoint,
  ...ORIGIN,
  cropWidth: cropSize,
  cropHeight: cropSize,
  scale: 1,
});

export class CameraCommands {
  readonly #camera: Camera;
  readonly #send: PacketSender;

  constructor(camera: Camera, send: PacketSender) {
    this.#camera = camera;
    this.#send = send;
  }

  readonly requestPrices = (): void => this.#send(encodeOpenCamera({ viewpoint: PRICES_ONLY }));

  open(viewpoint: Viewpoint): void {
    this.#send(encodeOpenCamera({ viewpoint: JSON.stringify(writeViewport(viewpoint, PHOTO_SIZE)) }));
  }

  takeShot(viewpoint: Viewpoint, position: number): void {
    const replaced = this.#camera.shots[position];
    if (replaced) this.discardShot(replaced.id);
    const viewport = writeViewport(viewpoint, PHOTO_SIZE);
    const request = this.#writeRequest('shot', { action: 'capture', viewport }, position);
    this.#send(encodeRequestPhoto({ details: request }));
  }

  saveRoomPicture(viewpoint: Viewpoint): void {
    const viewport = writeViewport(viewpoint, ROOM_PICTURE_SIZE);
    this.#send(encodeSaveRoomPicture({ details: this.#writeRequest('roomPicture', { action: 'capture', viewport }) }));
  }

  readonly orderPrint = ({ effects, isZoomed, shotId }: PrintOrder): void => {
    const request = this.#writeRequest('print', { action: 'render', draftId: shotId, effects, zoom: isZoomed });
    this.#send(encodeRequestPhoto({ details: request }));
  };

  readonly discardShot = (shotId: string): void => {
    this.#camera.discardShot(shotId);
    this.#send(
      encodeRequestPhoto({ details: JSON.stringify({ v: REQUEST_VERSION, action: 'delete', draftId: shotId }) }),
    );
  };

  readonly buyPoster = (printId: string): void => this.#send(encodeBuyPoster({ printId }));

  readonly publish = (printId: string): void => this.#send(encodePublishPrint({ printId }));

  #writeRequest(request: PhotoRequest, details: object, position?: number): string {
    const requestId = crypto.randomUUID();
    this.#camera.awaitReply(request, requestId, position);
    setTimeout(() => this.#camera.stopAwaiting(requestId), REPLY_TIMEOUT_MILLISECONDS);
    return JSON.stringify({ v: REQUEST_VERSION, requestId, ...details });
  }
}
