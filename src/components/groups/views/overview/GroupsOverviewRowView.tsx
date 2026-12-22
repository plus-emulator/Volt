import { CSSProperties, FC } from 'react';
import { CreateLinkEvent, LocalizeText } from '../../../../api';
import { LayoutBadgeImageView } from '../../../../common';
import { AirSkinButton } from '../../../../common/air/AirSkinButton';
import { NativeText } from '../../../../common/native-text/NativeText';
import { SubpixelText } from '../../../../common/native-text/SubpixelText';
import { usePhoneWidth } from '../../../../hooks';
import { GroupText } from '../GroupNativeLayout';
import { GroupRow } from './GroupListDataSource';
import { INVITATIONS_LIST, NEW_LIST } from './GroupsOverviewController';

// A colorized skin keeps 255 and drops every other channel by one (AIR multiplies by colour / 256).
const airFill = (color: number) =>
    [16, 8, 0].reduce((fill, shift) => {
        const channel = (color >> shift) & 0xff;
        return fill | ((channel === 255 ? 255 : Math.max(0, channel - 1)) << shift);
    }, 0);

// GroupRowView.as: invited, owner, admin, member, other.
const roleColor = (row: GroupRow) =>
    row.invitationId !== 0 ? 0xffedd3 : row.role === 3 ? 0xfff2cc : row.role === 2 ? 0xe2ecf8 : row.role === 1 ? 0xe3eddb : 0xefefe8;

interface GroupsOverviewRowViewProps {
    row: GroupRow;
    listType: number;
    disabled: boolean;
    answerPending: boolean;
    onRespond: (accept: boolean) => void;
}

/** One `group_row` of the groups overview, 474 x 123 (484 wide while the list has no scrollbar); the description grows it. */
export const GroupsOverviewRowView: FC<GroupsOverviewRowViewProps> = ({ row, listType, disabled, answerPending, onRespond }) => {
    const descriptionWidth = usePhoneWidth(430, 66);
    const isInvitation = row.invitationId !== 0;
    const showRole = isInvitation || row.role !== 0;
    const showHomeRoom = listType !== INVITATIONS_LIST && row.homeRoomId > 0;
    const showMetadata = listType === NEW_LIST || isInvitation;
    const roleFill = airFill(roleColor(row));
    const openGroup = () => CreateLinkEvent(`group/${row.groupId}`);

    let metadata = '';
    let metadataTooltip: string = undefined;

    if (listType === NEW_LIST) metadata = LocalizeText('groups.created', ['date'], [row.creationDate]);
    else if (isInvitation && row.inviterId === 0) metadata = LocalizeText('groups.invitation.by_wired');
    else if (isInvitation && !row.inviterName.length) metadata = LocalizeText('groups.invitation.by_user_unavailable');
    else if (isInvitation) {
        metadata = LocalizeText('groups.invitation.by_user', ['name'], [row.inviterName]);
        metadataTooltip = LocalizeText('groups.invitation.by_user.tooltip', ['name'], [row.inviterName]);
    }

    return (
        <div className={`volt-groups-overview-row air-border-filled${disabled ? ' is-disabled' : ''}`}>
            <div className="volt-groups-overview-row__top">
                <div className="volt-groups-overview-row__open" title={row.name} onClick={openGroup}>
                    <div className="volt-groups-overview-row__badge">
                        <LayoutBadgeImageView badgeCode={row.badgeCode} isGroup={true} />
                    </div>
                    <div className="volt-groups-overview-row__heading">
                        <NativeText transparent clipToWindow background={0xffffff} maxWidth={259} overrides={{ color: 0x24251f }} text={row.name} textStyle="u_bold" />
                        <NativeText transparent
                            background={0xffffff}
                            overrides={{ color: 0x696a60 }}
                            text={LocalizeText('groups.members', ['count'], [String(row.memberCount)])}
                            textStyle="u_regular"
                        />
                    </div>
                    {showRole && (
                        <div
                            className="volt-groups-overview-row__role air-border-filled"
                            style={{ '--air-border-color': `#${roleFill.toString(16).padStart(6, '0')}` } as CSSProperties}
                        >
                            <SubpixelText
                                align="paragraph"
                                background={roleFill}
                                className="volt-groups-overview-row__role-text"
                                color={0x46565b}
                                text={LocalizeText(isInvitation ? 'groups.role.invited' : `groups.role.${row.role}`)}
                                textStyle="u_regular"
                                transparent
                                width={104}
                            />
                        </div>
                    )}
                </div>
            </div>
            <div className="volt-groups-overview-row__description">
                {!!row.description && (
                    <NativeText transparent
                        clipToWindow
                        background={0xffffff}
                        maxWidth={descriptionWidth}
                        overrides={{ color: 0x51524a }}
                        text={row.description.replace(/\r\n?/g, '\n')}
                        textStyle="u_regular"
                    />
                )}
            </div>
            <div className="volt-groups-overview-row__bottom">
                <span className="volt-groups-overview-row__line" />
                {showHomeRoom && (
                    <div className="volt-groups-overview-row__home" onClick={() => CreateLinkEvent(`navigator/goto/${row.homeRoomId}`)}>
                        <GroupText transparent background={0xffffff} overrides={{ color: 0x267b91, underline: true }} text={LocalizeText('groups.home_room')} x={0} y={2} />
                    </div>
                )}
                {showMetadata && (
                    <div className={`volt-groups-overview-row__metadata${isInvitation ? ' is-invitation' : ''}`} title={metadataTooltip}>
                        <GroupText
                            transparent
                            background={0xffffff}
                            overrides={isInvitation ? { color: 0x626457, size: 11 } : { color: 0x4d7545 }}
                            text={metadata}
                            x={0}
                            y={3}
                        />
                    </div>
                )}
                {isInvitation && (
                    <div className="volt-groups-overview-row__actions">
                        <AirSkinButton
                            caption={LocalizeText('groups.invitation.accept')}
                            className="volt-groups-overview-row__accept"
                            disabled={disabled || answerPending}
                            height={25}
                            skinColor={0x478c27}
                            style={{ width: 59 }}
                            textStyle="button_shiny_regular_white"
                            onClick={() => onRespond(true)}
                        />
                        <AirSkinButton
                            caption={LocalizeText('groups.invitation.reject')}
                            disabled={disabled || answerPending}
                            height={25}
                            style={{ width: 55 }}
                            onClick={() => onRespond(false)}
                        />
                    </div>
                )}
                <AirSkinButton
                    caption={LocalizeText('groups.details')}
                    className="volt-groups-overview-row__details"
                    disabled={disabled}
                    height={25}
                    style={{ width: 116 }}
                    onClick={openGroup}
                />
            </div>
        </div>
    );
};
