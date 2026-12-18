import { GROUPS_PAGE_SIZE, GroupListDataSource, GroupListRequest, GroupListResult, GroupRow, GroupSummaryData } from './GroupListDataSource';

export const INVITATIONS_LIST = 3;
export const FIRST_LIST = 4;
export const NEW_LIST = 5;
const SEARCH_MAX_LENGTH = 30;
const SEARCH_DELAY_MS = 300;

export interface GroupsOverviewPorts {
    request: GroupListRequest;
    respond: (invitationId: number, answer: number) => void;
    rejectAll: () => void;
    /** A notification bubble with a `groups.*` text key and an optional link. */
    notify: (key: string, link?: string) => void;
    confirmRejectAll: (onConfirm: () => void, onCancel: () => void) => void;
    pendingCount: () => number;
    changed: () => void;
}

export interface GroupInvitationAction {
    invitationId: number;
    action: number;
    resultCode: number;
    keepInvitation: boolean;
    group: GroupSummaryData | null;
}

/** The overview state and its rules, like AIR `GroupsController` (list, page, search, invitations, refreshes). */
export class GroupsOverviewController {
    public listType = FIRST_LIST;
    public pageIndex = 0;
    public search = '';
    public entries: GroupRow[] = [];
    public totalResults = 0;
    public loading = false;
    /** The result code of a failed page, 0 when the page loaded. */
    public errorCode = 0;
    public rejectAllPending = false;
    /** Counts the delivered pages; the list scrolls back to the top on each one. */
    public pageVersion = 0;

    private visible = false;
    private waiting = false;
    private pageLoaded = false;
    private refreshQueued = false;
    private confirmOpen = false;
    private searchTimer: ReturnType<typeof setTimeout> = null;
    private pendingAnswers = new Set<number>();
    private removedInvitations = new Set<number>();
    private readonly dataSource: GroupListDataSource;

    constructor(private readonly ports: GroupsOverviewPorts) {
        this.dataSource = new GroupListDataSource(ports.request);
    }

    public get pageCount(): number {
        return Math.max(1, Math.ceil(this.totalResults / GROUPS_PAGE_SIZE));
    }

    public isAnswerPending(invitationId: number): boolean {
        return this.rejectAllPending || this.pendingAnswers.has(invitationId);
    }

    /** Opening keeps the last list, page and search unless the list was changed from outside. */
    public show(listType: number): void {
        this.visible = true;
        this.stopSearchTimer();

        if (listType !== this.listType) this.resetList(listType);

        this.requestPage();
    }

    public hide(): void {
        this.visible = false;
    }

    public selectList(listType: number): void {
        if (listType === this.listType) return;

        this.stopSearchTimer();
        this.resetList(listType);
        this.requestPage();
    }

    public searchChanged(text: string): void {
        this.search = text.trim().slice(0, SEARCH_MAX_LENGTH);
        this.dataSource.invalidate();
        this.pageLoaded = false;
        this.waiting = false;
        this.loading = true;
        this.stopSearchTimer();
        this.searchTimer = setTimeout(() => this.submitSearch(), SEARCH_DELAY_MS);
        this.ports.changed();
    }

    public submitSearch(): void {
        this.stopSearchTimer();
        this.pageIndex = 0;
        this.requestPage();
    }

    public changePage(delta: number): void {
        const pageIndex = Math.max(0, Math.min(this.pageCount - 1, this.pageIndex + delta));

        if (this.waiting || pageIndex === this.pageIndex) return;

        this.pageIndex = pageIndex;
        this.requestPage();
    }

    public onListResult(result: GroupListResult): void {
        this.dataSource.onResult(result);
    }

    public refreshVisiblePage(): void {
        if (!this.visible || this.searchTimer !== null) {
            this.dataSource.invalidate();
            this.waiting = false;

            return;
        }

        if (this.waiting) {
            this.refreshQueued = true;

            return;
        }

        this.dataSource.invalidate();
        this.requestPage();
    }

    public respond(invitationId: number, accept: boolean): void {
        if (this.isAnswerPending(invitationId)) return;

        this.pendingAnswers.add(invitationId);
        this.ports.respond(invitationId, accept ? 0 : 1);
        this.ports.changed();
    }

    public rejectAll(): void {
        if (this.ports.pendingCount() === 0 || this.rejectAllPending || this.confirmOpen) return;

        this.confirmOpen = true;
        this.ports.confirmRejectAll(
            () => {
                this.confirmOpen = false;

                if (this.ports.pendingCount() === 0 || this.rejectAllPending) return;

                this.rejectAllPending = true;
                this.ports.rejectAll();
                this.ports.changed();
            },
            () => (this.confirmOpen = false)
        );
    }

    public onInvitationAction(result: GroupInvitationAction): void {
        if (result.action === 3) {
            this.rejectAllPending = false;

            if (result.resultCode === 0) {
                if (this.listType === INVITATIONS_LIST) {
                    this.pageIndex = 0;
                    this.refreshVisiblePage();
                }

                this.ports.notify('groups.invitation.reject_all.done');
            } else {
                this.ports.notify(`groups.result.${result.resultCode}`);
            }

            this.ports.changed();

            return;
        }

        // The invitation popup answers its own invitations and shows their errors; the overview reports only the answers it sent.
        const answeredHere = this.pendingAnswers.delete(result.invitationId);

        if (!result.keepInvitation && result.action !== 2) this.removeInvitation(result.invitationId);
        if (result.group) this.updateGroup(result.group);
        if (result.resultCode !== 0 && answeredHere) this.ports.notify(`groups.result.${result.resultCode}`, 'groups/invites');

        this.ports.changed();
    }

    /** A new invitation goes to the top of the first invitations page without a reload. */
    public invitationAdded(row: GroupRow): void {
        if (this.listType !== INVITATIONS_LIST) return;

        if (!this.visible) {
            this.dataSource.invalidate();
            this.waiting = false;

            return;
        }

        if (!row.name.toLowerCase().includes(this.search.toLowerCase())) return;

        if (!this.pageLoaded || this.pageIndex !== 0) {
            this.refreshVisiblePage();

            return;
        }

        this.dataSource.invalidate();

        if (this.entries.some((entry) => entry.invitationId === row.invitationId)) return;

        this.entries = [row, ...this.entries].slice(0, GROUPS_PAGE_SIZE);
        this.totalResults++;
        this.ports.changed();
    }

    public removeInvitation(invitationId: number): void {
        if (this.removedInvitations.has(invitationId)) return;

        this.removedInvitations.add(invitationId);

        if (this.listType !== INVITATIONS_LIST) return;

        if (!this.pageLoaded) {
            this.refreshVisiblePage();

            return;
        }

        this.dataSource.invalidate();

        const index = this.entries.findIndex((entry) => entry.invitationId === invitationId);

        if (index >= 0) {
            this.entries = this.entries.filter((_, entryIndex) => entryIndex !== index);
            this.totalResults = Math.max(0, this.totalResults - 1);

            if (this.pageIndex >= this.pageCount) {
                this.pageIndex = this.pageCount - 1;
                this.refreshVisiblePage();
            } else if ((this.pageIndex + 1) * GROUPS_PAGE_SIZE <= this.totalResults) {
                this.refreshVisiblePage();
            }
        } else if (this.search.length === 0 && this.pageIndex === 0) {
            this.totalResults = this.ports.pendingCount();
        } else {
            this.refreshVisiblePage();
        }

        this.ports.changed();
    }

    public dispose(): void {
        this.stopSearchTimer();
        this.dataSource.invalidate();
    }

    private updateGroup(group: GroupSummaryData): void {
        this.entries = this.entries.map((entry) => (entry.groupId === group.groupId ? { ...entry, ...group } : entry));
    }

    private resetList(listType: number): void {
        this.listType = listType;
        this.pageIndex = 0;
        this.search = '';
    }

    private requestPage(): void {
        this.stopSearchTimer();
        this.waiting = true;
        this.pageLoaded = false;
        this.refreshQueued = false;
        this.loading = true;
        this.dataSource.requestPage(
            this.listType,
            this.search,
            this.pageIndex,
            (entries, pageIndex, totalResults) => this.onPageData(entries, pageIndex, totalResults),
            (resultCode) => this.onPageError(resultCode)
        );
        this.ports.changed();
    }

    private onPageData(entries: GroupRow[], pageIndex: number, totalResults: number): void {
        this.waiting = false;

        if (this.refreshQueued) {
            this.dataSource.invalidate();
            this.requestPage();

            return;
        }

        this.loading = false;
        this.errorCode = 0;
        this.entries = entries;
        this.pageIndex = pageIndex;
        this.totalResults = totalResults;
        this.pageLoaded = true;
        this.pageVersion++;
        this.ports.changed();
    }

    private onPageError(resultCode: number): void {
        this.waiting = false;

        if (this.refreshQueued) {
            this.dataSource.invalidate();
            this.requestPage();

            return;
        }

        this.loading = false;
        this.errorCode = resultCode;
        this.entries = [];
        this.ports.changed();
    }

    private stopSearchTimer(): void {
        clearTimeout(this.searchTimer);
        this.searchTimer = null;
    }
}
