import { useState } from 'react';
import { type PartProps, Place, type ThemeLinks, ThemePicker } from 'volt-plugin-sdk';
import { VisitDesktop } from 'volt-plugin-sdk/volt';

const buttonClass = 'rounded-md bg-orange-600 px-3 py-1 text-xs font-bold text-white hover:bg-orange-500';

/** The toolbar of the sunset theme. It says where the chat field and the friend bar go, and offers the theme pick. */
export const SunsetToolbar = ({ isInRoom, links }: PartProps['core.toolbar'] & { links: ThemeLinks }) => {
    const [isPickerOpen, setPickerOpen] = useState(false);

    return (
        <div className="absolute right-0 bottom-0 left-0 z-[70] flex h-12 items-center gap-2 bg-gradient-to-r from-orange-900 to-rose-800 px-3">
            <button type="button" className={buttonClass} onClick={() => (isInRoom ? VisitDesktop() : links.open('navigator/goto/home'))}>
                {isInRoom ? 'Hotel' : 'Home'}
            </button>
            <button type="button" className={buttonClass} onClick={() => links.open('navigator/toggle')}>
                Rooms
            </button>
            <button type="button" className={buttonClass} onClick={() => links.open('catalog/toggle/normal')}>
                Shop
            </button>
            <button type="button" className={buttonClass} onClick={() => setPickerOpen(!isPickerOpen)}>
                Theme
            </button>
            {isPickerOpen && (
                <div className="absolute bottom-14 left-3 w-56 rounded-md bg-white p-2">
                    <ThemePicker />
                </div>
            )}
            {isInRoom && <Place name="toolbar.chat-field" className="ml-3 flex h-9 w-[420px] items-center" />}
            <Place name="toolbar.friend-bar" className="tb-right-friend-bar ml-auto" />
        </div>
    );
};
