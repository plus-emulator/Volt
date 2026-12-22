import { GroupSettingsEvent, HabboGroupDeactivatedMessageEvent } from '@volt/renderer';
import { FC, useState } from 'react';
import { GroupBadgePart, IGroupData, LocalizeText } from '../../../api';
import { useMessageEvent } from '../../../hooks';
import { useGroupsWindowStore } from '../../../state';
import { GroupManagementWindow } from './GroupManagementWindow';
import { GroupText } from './GroupNativeLayout';
import { GroupTabBadgeView } from './tabs/GroupTabBadgeView';
import { GroupTabColorsView } from './tabs/GroupTabColorsView';
import { GroupTabIdentityView } from './tabs/GroupTabIdentityView';
import { GroupTabSettingsView } from './tabs/GroupTabSettingsView';

const SETTINGS_TAB = 5;
const TABS: number[] = [1, 2, 3, SETTINGS_TAB];

// edit_guild_tab_context sits at (-6, 89); its tab_buttons scale to their captions: [x, width, caption shift] as drawn by the v75 client.
const TAB_RECTS: [number, number, number][] = [
    [0, 78, 2],
    [78, 75, 1],
    [153, 75, 1],
    [228, 81, 1]
];

export const GroupManagerView: FC<{}> = (props) => {
    const [currentTab, setCurrentTab] = useState<number>(1);
    const [closeAction, setCloseAction] = useState<{ action: () => boolean }>(null);
    const [groupData, setGroupData] = useState<IGroupData>(null);
    // The group as the server sent it; the Reset buttons go back to it.
    const [openedData, setOpenedData] = useState<IGroupData>(null);
    const [isOwner, setIsOwner] = useState(false);

    // GuildManagementWindowCtrl.saveView: the tab being left is validated and sent, changed or not; a viewer who is not the owner sends nothing.
    const saveTab = () => {
        const isSaved = !isOwner || !closeAction?.action || closeAction.action();

        if (isSaved && currentTab !== SETTINGS_TAB) useGroupsWindowStore.getState().addSavedLook();

        return isSaved;
    };

    const onClose = () => {
        if (!saveTab()) return;

        setCloseAction(null);
        setGroupData(null);
    };

    const changeTab = (tab: number) => {
        if (tab === currentTab || !saveTab()) return;

        setCurrentTab(tab);
    };

    useMessageEvent<GroupSettingsEvent>(GroupSettingsEvent, (event) => {
        const parser = event.getParser();

        const groupBadgeParts: GroupBadgePart[] = [];

        parser.badgeParts.forEach((part, id) => {
            groupBadgeParts.push(new GroupBadgePart(part.isBase ? GroupBadgePart.BASE : GroupBadgePart.SYMBOL, part.key, part.color, part.position));
        });

        setCurrentTab(1);
        setCloseAction(null);
        setIsOwner(parser.isOwner);

        const data: IGroupData = {
            groupId: parser.id,
            groupName: parser.title,
            groupDescription: parser.description,
            groupHomeroomId: parser.roomId,
            groupState: parser.state,
            groupCanMembersDecorate: parser.canMembersDecorate,
            groupAllowsPrivateInvitations: parser.allowPrivateInvitations,
            groupMembersCount: parser.membersCount,
            groupBadgeCode: parser.badgeCode,
            groupColors: [parser.colorA, parser.colorB],
            groupBadgeParts
        };

        setGroupData(data);
        setOpenedData(data);
    });

    useMessageEvent<HabboGroupDeactivatedMessageEvent>(HabboGroupDeactivatedMessageEvent, (event) =>
    {
        if (groupData?.groupId !== event.getParser().groupId) return;

        setCloseAction(null);
        setGroupData(null);
    });

    if (!groupData || groupData.groupId <= 0) return null;

    return (
        <GroupManagementWindow
            caption={LocalizeText(`group.edit.tabcaption.${currentTab}`)}
            description={LocalizeText(`group.edit.tabdesc.${currentTab}`)}
            headerImageStep={currentTab}
            tabs={
                isOwner && (
                <div className="volt-group-native__tabs">
                    {TABS.map((tab, index) => (
                        <button
                            key={tab}
                            className={`volt-group-native__tab${currentTab === tab ? ' is-selected' : ''}`}
                            style={{ left: TAB_RECTS[index][0], width: TAB_RECTS[index][1], paddingLeft: TAB_RECTS[index][2] * 2 }}
                            type="button"
                            onClick={() => changeTab(tab)}
                        >
                            <GroupText blend="multiply" className="is-static" text={LocalizeText(`group.edit.tab.${tab}`)} textStyle="button_tab" x={0} y={0} />
                        </button>
                    ))}
                </div>
                )
            }
            uniqueKey="group-manager"
            activation={openedData}
            onClose={onClose}
            onDeactivate={saveTab}
        >
            {currentTab === 1 && <GroupTabIdentityView groupData={groupData} setCloseAction={setCloseAction} setGroupData={setGroupData} />}
            {currentTab === 2 && <GroupTabBadgeView groupData={groupData} setCloseAction={setCloseAction} setGroupData={setGroupData} savedParts={openedData.groupBadgeParts} />}
            {currentTab === 3 && <GroupTabColorsView groupData={groupData} savedColors={openedData.groupColors} setCloseAction={setCloseAction} setGroupData={setGroupData} />}
            {currentTab === SETTINGS_TAB && <GroupTabSettingsView groupData={groupData} setCloseAction={setCloseAction} setGroupData={setGroupData} />}
        </GroupManagementWindow>
    );
};
