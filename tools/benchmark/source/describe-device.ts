import type { Targets } from './targets.ts';

const SOFTWARE_GRAPHICS = /swiftshader|llvmpipe|basic render/i;

export const hasGraphicsCard = (graphicsCard: string): boolean => !SOFTWARE_GRAPHICS.test(graphicsCard);

export const readGraphicsCard = (canvas: HTMLCanvasElement): string => {
  const gl = canvas.getContext('webgl2');
  const extension = gl?.getExtension('WEBGL_debug_renderer_info');
  const name: unknown = gl?.getParameter(extension?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
  return typeof name === 'string' ? name : 'not told by this browser';
};

const readBuild = (): string => {
  const commit: unknown = import.meta.env['VITE_BUILD_COMMIT'];
  return typeof commit === 'string' ? commit : 'not told';
};

interface DeviceOptions {
  readonly graphicsCard: string;
  readonly displayInterval: number;
  readonly targets: Targets;
}

export const describeDevice = ({
  displayInterval,
  graphicsCard,
  targets,
}: DeviceOptions): Readonly<Record<string, string>> => ({
  Build: readBuild(),
  'Measured as': targets.device,
  'Graphics card': graphicsCard,
  'Display rate': `${Math.round(1000 / displayInterval)} Hz`,
  Screen: `${screen.width} × ${screen.height}`,
  Page: `${innerWidth} × ${innerHeight}`,
  'Pixel ratio': String(Math.round(devicePixelRatio * 100) / 100),
  Browser: navigator.userAgent,
});
