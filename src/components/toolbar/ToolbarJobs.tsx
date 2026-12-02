import { Dispose, DropBounce, EaseOut, JumpBy, Motions, Queue, VoltToolbarAnimateIconEvent, Wait } from '@volt/renderer';
import { FC } from 'react';
import { useVoltEvent } from '../../hooks';

const animateIconToToolbar = (iconName: string, image: HTMLImageElement, x: number, y: number) =>
{
    const target = Array.from(document.body.getElementsByClassName(iconName)).find(element => (element as HTMLElement).offsetParent) as HTMLElement;

    if(!target) return;

    image.className = 'toolbar-icon-animation';
    image.style.visibility = 'visible';
    image.style.left = (x + 'px');
    image.style.top = (y + 'px');

    document.body.append(image);

    const targetBounds = target.getBoundingClientRect();
    const imageBounds = image.getBoundingClientRect();
    const left = (imageBounds.x - targetBounds.x);
    const top = (imageBounds.y - targetBounds.y);
    const squared = Math.sqrt(((left * left) + (top * top)));
    const wait = (500 - Math.abs(((((1 / squared) * 100) * 500) * 0.5)));
    const height = 20;
    const motionName = (`ToolbarBouncing[${ iconName }]`);

    if(!Motions.getMotionByTag(motionName))
    {
        Motions.runMotion(new Queue(new Wait((wait + 8)), new DropBounce(target, 400, 12))).tag = motionName;
    }

    const motion = new Queue(new EaseOut(new JumpBy(image, wait, ((targetBounds.x - imageBounds.x) + height), (targetBounds.y - imageBounds.y), 100, 1), 1), new Dispose(image));

    Motions.runMotion(motion);
};

/** Work the toolbar does for others. It runs also when a theme replaces the toolbar. */
export const ToolbarJobs: FC<{}> = () =>
{
    // A picked-up item flies to the visible element with the class `icon-inventory`, in any toolbar.
    useVoltEvent<VoltToolbarAnimateIconEvent>(VoltToolbarAnimateIconEvent.ANIMATE_ICON, event => animateIconToToolbar('icon-inventory', event.image, event.x, event.y));

    return null;
};
