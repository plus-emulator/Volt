export const paintCanvas = (canvas: HTMLCanvasElement, image: ImageData): void => {
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext('2d')?.putImageData(image, 0, 0);
};
