import { FC, useLayoutEffect, useRef } from 'react';
import celebrationPicture from '../../../assets/images/wired/holidays/celebration.png';
import cityPicture from '../../../assets/images/wired/holidays/city.png';
import fireworksPicture from '../../../assets/images/wired/holidays/fireworks.png';
import shadePicture from '../../../assets/images/wired/holidays/shade.png';
import skyPicture from '../../../assets/images/wired/holidays/sky.png';
import snowPicture from '../../../assets/images/wired/holidays/snow.png';
import tallShadePicture from '../../../assets/images/wired/holidays/tall-shade.png';
import { cutBannerCorners, loadImage } from './WiredBannerImages';

const FRAMES_PER_SECOND = 16;
const SNOW_PERIOD = 64;
const SNOW_MARGIN = 16;
const TALL_HEIGHT = 72;
const SKY_SHOW = { width: 48, height: 48, seconds: 6, rows: 1, snowLayers: 2 };
const CITY_SHOW = { width: 96, height: 64, seconds: 15, rows: 4, snowLayers: 1 };

/** The New Year show runs from 26 December to the end of January in UTC. */
const isNewYear = (date: Date) => date.getUTCMonth() === 0 || (date.getUTCMonth() === 11 && date.getUTCDate() >= 26);

/** The widest line of the box name, which lies on the picture. */
const titleWidth = (canvas: HTMLCanvasElement) => {
    const lines = canvas.closest('.volt-wired__summary')?.querySelector('.volt-wired__summary-copy')?.children ?? [];

    return Math.max(0, ...Array.from(lines, (line) => (line.firstElementChild ?? line).getBoundingClientRect().width));
};

/** The holiday header: a night picture with fireworks and snow, 16 frames a second. */
export const WiredHolidayCanvas: FC<{ hasControls: boolean }> = ({ hasControls }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useLayoutEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const newYear = isNewYear(new Date());
        const show = newYear ? CITY_SHOW : SKY_SHOW;
        const stands = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        let timer = 0;
        let cancelled = false;
        let render = () => {};

        Promise.all([newYear ? cityPicture : skyPicture, newYear ? celebrationPicture : fireworksPicture, snowPicture, shadePicture, tallShadePicture].map(loadImage)).then(([sky, sparks, snow, shade, tallShade]) => {
            if (cancelled) return;

            render = () => {
                const bannerWidth = canvas.clientWidth;
                const bannerHeight = canvas.clientHeight;
                const width = Math.min(bannerWidth, snow.width - SNOW_MARGIN);
                const height = Math.min(bannerHeight, sky.height);
                if (width <= 0 || height <= 0) return;

                if (canvas.width !== bannerWidth) canvas.width = bannerWidth;
                if (canvas.height !== bannerHeight) canvas.height = bannerHeight;

                const frame = stands ? 0 : Math.floor((performance.now() * FRAMES_PER_SECOND) / 1000);
                const context = canvas.getContext('2d');
                context.setTransform(1, 0, 0, 1, bannerWidth - width, bannerHeight - height);
                context.clearRect(width - bannerWidth, height - bannerHeight, bannerWidth, bannerHeight);
                context.drawImage(sky, sky.width - width, sky.height - height, width, height, 0, 0, width, height);

                const cycle = FRAMES_PER_SECOND * show.seconds;
                const columns = sparks.width / show.width;
                const length = columns * show.rows;
                const step = frame % cycle;

                if (step < length) {
                    const round = Math.floor(frame / cycle);
                    const index = round * length + step;
                    const x = newYear ? width - show.width : width - (round % 2 === 0 ? 77 : 67);

                    context.drawImage(sparks, (index % columns) * show.width, (Math.floor(index / columns) * show.height) % sparks.height, show.width, show.height, x, newYear ? 0 : 2, show.width, show.height);
                }

                for (let layer = 0; layer < show.snowLayers; layer++) {
                    const x = 8 + Math.round(7 * Math.sin(frame / 27 + layer));
                    const y = ((layer + 1) * snow.height) / 2 - height - ((frame * (layer + 1)) % SNOW_PERIOD);

                    context.drawImage(snow, x, y, width, height, 0, 0, width, height);
                }

                if (titleWidth(canvas) + 94 > width || (height > TALL_HEIGHT && width < 360) || hasControls) {
                    const picture = newYear && height > TALL_HEIGHT ? tallShade : shade;

                    context.drawImage(picture, width - picture.width, height - picture.height);
                }

                context.setTransform(1, 0, 0, 1, 0, 0);
                cutBannerCorners(context, bannerWidth);
            };

            render();
            if (!stands) timer = window.setInterval(render, 1000 / FRAMES_PER_SECOND);
        });

        const observer = new ResizeObserver(() => render());
        observer.observe(canvas);

        return () => {
            cancelled = true;
            window.clearInterval(timer);
            observer.disconnect();
        };
    }, [hasControls]);

    return <canvas ref={canvasRef} className="volt-wired__banner-canvas" aria-hidden="true" />;
};
