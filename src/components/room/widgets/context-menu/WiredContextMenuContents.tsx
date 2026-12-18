import { IWiredContextMenuItem } from '@volt/renderer';
import { FC } from 'react';
import { LocalizeText } from '../../../../api';

/** The item id of the "Back to normal menu" row; the server never uses it. */
export const WIRED_CONTEXT_MENU_NORMAL_ITEM = 0;

interface WiredContextMenuContentsProps {
    title: string;
    items: IWiredContextMenuItem[];
    showNormalMenu?: boolean;
    onClick: (itemId: number) => void;
}

/** The title and rows of Habbo's `wired_context_menu` layout. A disabled row does nothing. */
export const WiredContextMenuContents: FC<WiredContextMenuContentsProps> = ({ title, items, showNormalMenu = false, onClick }) => {
    const rows = showNormalMenu ? [...items, { id: WIRED_CONTEXT_MENU_NORMAL_ITEM, text: LocalizeText('wired.context_menu.normal'), enabled: true }] : items;

    return (
        <>
            <div className="volt-wired-context-menu__title" data-title={title}>{title}</div>
            <div className="volt-wired-context-menu__items">
                {rows.map((item) => (
                    <div
                        key={item.id}
                        className={`volt-wired-context-menu__item ${item.enabled ? '' : 'is-disabled'}`}
                        data-volt-part="menu-item"
                        onClick={() => item.enabled && onClick(item.id)}
                    >
                        {item.text}
                    </div>
                ))}
            </div>
        </>
    );
};
