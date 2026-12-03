import { Button, Column, Window } from 'volt-plugin-sdk';
import { viewOf } from './clicks';

/** The window gets data, a text function and a callback, never the whole `volt` object, so it shows what it uses. */
export interface ClicksWindowProps {
    count: number;
    text(key: string, values?: Record<string, string | number>): string;
    onClick(): void;
}

// Volt colours span, p, label and button inside a window, so text sits in div elements.
export const ClicksWindow = ({ count, text, onClick }: ClicksWindowProps) => {
    const view = viewOf(count);

    return (
        <Window title={text('__ID__.title')} width={260}>
            <Column gap={2}>
                <div className={view.isMany ? '__ID__-count is-many' : '__ID__-count'}>{text('__ID__.clicks', { count: view.count })}</div>
                <Button onClick={onClick}>{text('__ID__.click')}</Button>
            </Column>
        </Window>
    );
};
