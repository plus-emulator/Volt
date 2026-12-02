import { type PartProps, Place } from 'volt-plugin-sdk';
import { CreateLinkEvent, VisitDesktop } from 'volt-plugin-sdk/volt';

interface ToolbarButton {
    id: string;
    label: string;
    onClick: () => void;
}

const buttonsFor = (isInRoom: boolean): ToolbarButton[] => [
    isInRoom
        ? { id: 'hotel', label: 'Hotel', onClick: () => VisitDesktop() }
        : { id: 'home', label: 'Home', onClick: () => CreateLinkEvent('navigator/goto/home') },
    { id: 'rooms', label: 'Rooms', onClick: () => CreateLinkEvent('navigator/toggle') },
    { id: 'shop', label: 'Shop', onClick: () => CreateLinkEvent('catalog/toggle/normal') },
    ...(isInRoom ? [{ id: 'inventory', label: 'Inventory', onClick: () => CreateLinkEvent('inventory/toggle') }] : []),
    { id: 'friends', label: 'Friends', onClick: () => CreateLinkEvent('friends/toggle') }
];

/** The toolbar of the sample theme. The chat field goes into the named place in its middle. */
export const SampleToolbar = ({ isInRoom }: PartProps['core.toolbar']) => (
    <div className="sample-toolbar">
        <div className="sample-toolbar__buttons">
            {buttonsFor(isInRoom).map((button) => (
                <button key={button.id} type="button" className="sample-toolbar__button" data-sample-button={button.id} onClick={button.onClick}>
                    {button.label}
                </button>
            ))}
        </div>
        {isInRoom && <Place name="toolbar.chat-field" className="sample-toolbar__chat" />}
    </div>
);
