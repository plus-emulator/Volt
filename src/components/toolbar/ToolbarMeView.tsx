import { CreateLinkEvent, GetRoomEngine, GetSessionDataManager, RoomObjectCategory } from '@volt/renderer';
import { Dispatch, FC, PropsWithChildren, SetStateAction, useEffect, useRef } from 'react';
import { DispatchUiEvent, GetConfigurationValue, GetRoomSession, GetUserProfile, localizeWithFallback } from '../../api';
import { GetVoltLayout, IsTouchLayout } from '../../api/touch';
import { Flex, LayoutItemCountView } from '../../common';
import { GuideToolEvent } from '../../events';
import { PluginMeMenuItemsView, PluginMenuGate } from '../../plugins/PluginSlots';
import { useGroupForumUnreadStore } from '../../state/groupForumUnreadStore';
import { useGroupsWindowStore } from '../../state/groupsWindowStore';

type ToolbarMeViewProps = PropsWithChildren<{
    useGuideTool: boolean;
    setMeExpanded: Dispatch<SetStateAction<boolean>>;
}>;

export const ToolbarMeView: FC<ToolbarMeViewProps> = (props) => (
    <PluginMenuGate info="me" of="avatar" onCancel={() => props.setMeExpanded(false)}>
        <ToolbarMeMenuView {...props} />
    </PluginMenuGate>
);

const ToolbarMeMenuView: FC<ToolbarMeViewProps> = (props) =>
{
    const { useGuideTool = false, setMeExpanded = null, children = null } = props;
    const elementRef = useRef<HTMLDivElement>(null);
    // MeMenuNewController.unseenForumsCount: the forums item carries the number of the user's forums with unread messages.
    const unreadForumsCount = useGroupForumUnreadStore((state) => state.unreadForumsCount);
    const invitationCount = useGroupsWindowStore((state) => state.invitationCount);

    useEffect(() =>
    {
        if (IsTouchLayout(GetVoltLayout())) return;

        const roomSession = GetRoomSession();

        if (!roomSession) return;

        GetRoomEngine().selectRoomObject(roomSession.roomId, roomSession.ownRoomIndex, RoomObjectCategory.UNIT);
    }, []);

    useEffect(() =>
    {
        const isTouch = IsTouchLayout(GetVoltLayout());
        const onOutside = (event: Event) =>
        {
            const target = event.target as HTMLElement | null;

            if (elementRef.current && target && elementRef.current.contains(target)) return;
            if (isTouch && target?.closest('.tb-memenu-avatar')) return;

            setMeExpanded(false);
        };

        const timeout = window.setTimeout(() =>
        {
            document.addEventListener('click', onOutside);
            if (isTouch) document.addEventListener('pointerdown', onOutside);
        }, 0);

        return () =>
        {
            window.clearTimeout(timeout);
            document.removeEventListener('click', onOutside);
            if (isTouch) document.removeEventListener('pointerdown', onOutside);
        };
    }, [setMeExpanded]);

    const open = (action: () => void) =>
    {
        setMeExpanded(false);
        action();
    };

    return (
        <Flex alignItems="center" className="volt-toolbar-me-popup" gap={2} innerRef={elementRef}>
            {GetConfigurationValue('guides.enabled') && useGuideTool && (
                <div className="tbme-item" onClick={() => open(() => DispatchUiEvent(new GuideToolEvent(GuideToolEvent.TOGGLE_GUIDE_TOOL)))}>
                    <span className="volt-icon icon-me-helper-tool" />
                    <span>{localizeWithFallback('widget.memenu.guide', 'Helper tool')}</span>
                </div>
            )}
            <div className="tbme-item" onClick={() => open(() => GetUserProfile(GetSessionDataManager().userId))}>
                <span className="volt-icon icon-me-profile" />
                <span>{localizeWithFallback('widget.memenu.profile', 'My profile')}</span>
            </div>
            <div className="tbme-item" onClick={() => open(() => CreateLinkEvent('groups/open'))}>
                <span className="volt-icon icon-me-groups" />
                <span>{localizeWithFallback('widget.memenu.groups', 'Groups')}</span>
                {invitationCount > 0 && <LayoutItemCountView count={invitationCount} />}
            </div>
            <div className="tbme-item" onClick={() => open(() => CreateLinkEvent('navigator/search/myworld_view'))}>
                <span className="volt-icon icon-me-rooms" />
                <span>{localizeWithFallback('widget.memenu.myrooms', 'My rooms')}</span>
            </div>
            <div className="tbme-item" onClick={() => open(() => CreateLinkEvent('avatar-editor/show'))}>
                <span className="volt-icon icon-me-clothing" />
                <span>{localizeWithFallback('widget.memenu.editavatar', 'Change looks')}</span>
            </div>
            <div className="tbme-item" onClick={() => open(() => CreateLinkEvent('groupforum/list/my'))}>
                <span className="volt-icon icon-me-forums" />
                <span>{localizeWithFallback('widget.memenu.forums', 'Forums')}</span>
                {unreadForumsCount > 0 && <LayoutItemCountView count={unreadForumsCount} />}
            </div>
            {/* MeMenuNewController (toolbar/memenu/MeMenuNewController.as:29): Collectibles shows only when both hub flags are on. */}
            {GetConfigurationValue('classic.collectibles.hub.enabled') && GetConfigurationValue('collectibles.hub.enabled') && (
                <div className="tbme-item" onClick={() => open(() => CreateLinkEvent('collectibles/open'))}>
                    <span className="volt-icon icon-me-collectibles" />
                    <span>{localizeWithFallback('memenu.collectibles', 'Collectibles')}</span>
                </div>
            )}
            <PluginMeMenuItemsView onClose={() => setMeExpanded(false)} />
            {children}
        </Flex>
    );
};
