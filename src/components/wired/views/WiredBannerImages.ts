export const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.src = src;
    });

/** The frame has rounded corners: 3 pixels of the first row and 1 of the next two show the frame. */
export const cutBannerCorners = (context: CanvasRenderingContext2D, width: number) => {
    [3, 1, 1].forEach((size, row) => {
        context.clearRect(0, row, size, 1);
        context.clearRect(width - size, row, size, 1);
    });
};
