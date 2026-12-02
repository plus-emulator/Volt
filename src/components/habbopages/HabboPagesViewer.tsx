import { FC } from 'react';
import { lazyWindow } from '../../common/lazyWindow';
import { useHabboPagesStore } from '../../state';

const LazyHabboPagesWindow = lazyWindow(
    () => import('./HabboPagesWindow').then((module) => ({ default: module.HabboPagesWindow })),
    'HabboPages'
);

export const HabboPagesViewer: FC<{}> = () => {
    const page = useHabboPagesStore((state) => state.page);
    const closePage = useHabboPagesStore((state) => state.close);

    if (!page) return null;

    return <LazyHabboPagesWindow onChunkError={closePage} onClose={closePage} page={page} />;
};
