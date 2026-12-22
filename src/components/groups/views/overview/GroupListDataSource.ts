export interface GroupSummaryData {
    groupId: number;
    name: string;
    description: string;
    badgeCode: string;
    memberCount: number;
    /** 0 none, 1 member, 2 admin, 3 owner. */
    role: number;
    homeRoomId: number;
}

/** One group list row: a GroupListEntry, or a group from an invitation added while the list is open. */
export interface GroupRow extends GroupSummaryData {
    invitationId: number;
    /** 0 when Wired sent the invitation. */
    inviterId: number;
    inviterName: string;
    creationDate: string;
}

export interface GroupListResult {
    requestId: number;
    resultCode: number;
    listType: number;
    chunkIndex: number;
    pageSize: number;
    normalizedQuery: string;
    totalResults: number;
    entries: GroupRow[];
}

export type GroupListRequest = (requestId: number, listType: number, chunkIndex: number, pageSize: number, query: string, sortOrder: number) => void;
type PageReady = (entries: GroupRow[], pageIndex: number, totalResults: number) => void;
type PageFailed = (resultCode: number) => void;

export const GROUPS_PAGE_SIZE = 20;
const CHUNK_SIZE = 100;
const PAGES_PER_CHUNK = CHUNK_SIZE / GROUPS_PAGE_SIZE;
const STALE_AFTER_MS = 60000;
const MAX_CACHED_CHUNKS = 3;

interface GroupListChunk {
    entries: GroupRow[];
    synchronizedAt: number;
}

/** Pages of 20 rows cut from server chunks of 100, like AIR `GroupListDataSource`. */
export class GroupListDataSource {
    private listType = -1;
    private query = '';
    private sortOrder = 0;
    private pageIndex = 0;
    private totalResults = -1;
    private lastRequestId = 0;
    private chunks = new Map<number, GroupListChunk>();
    /** requestId to chunk index of the requests still waiting for a reply. */
    private requests = new Map<number, number>();
    private syncing = new Set<number>();
    private onPage: PageReady = null;
    private onError: PageFailed = null;

    constructor(private readonly request: GroupListRequest) {}

    public requestPage(listType: number, query: string, sortOrder: number, pageIndex: number, onPage: PageReady, onError: PageFailed): void {
        if (listType !== this.listType || query !== this.query || sortOrder !== this.sortOrder) {
            this.invalidate();
            this.listType = listType;
            this.query = query;
            this.sortOrder = sortOrder;
        }

        this.pageIndex = Math.max(0, pageIndex);
        this.onPage = onPage;
        this.onError = onError;

        const chunkIndex = this.currentChunk;
        const chunk = this.chunks.get(chunkIndex);

        if (chunk) this.deliver(chunk);
        if (!chunk || this.isStale(chunk)) this.synchronizeChunk(chunkIndex);

        this.prefetchNextChunk();
    }

    public onResult(result: GroupListResult): void {
        const chunkIndex = this.requests.get(result.requestId);

        if (chunkIndex === undefined) return;

        this.requests.delete(result.requestId);
        this.syncing.delete(chunkIndex);

        if (result.listType !== this.listType || result.normalizedQuery.toLowerCase() !== this.query.toLowerCase()) return;

        if (result.resultCode !== 0) {
            if (chunkIndex === this.currentChunk) this.onError?.(result.resultCode);

            return;
        }

        if (result.pageSize !== CHUNK_SIZE) return;
        if (this.totalResults !== result.totalResults) this.chunks.clear();

        this.totalResults = result.totalResults;

        const chunk = { entries: result.entries, synchronizedAt: performance.now() };

        this.chunks.set(result.chunkIndex, chunk);
        this.pageIndex = Math.min(this.pageIndex, Math.max(0, Math.ceil(this.totalResults / GROUPS_PAGE_SIZE) - 1));

        if (result.chunkIndex === this.currentChunk) this.deliver(chunk);
        else if (!this.chunks.has(this.currentChunk)) this.synchronizeChunk(this.currentChunk);

        this.trimCache();
        this.prefetchNextChunk();
    }

    public invalidate(): void {
        this.chunks.clear();
        this.requests.clear();
        this.syncing.clear();
        this.totalResults = -1;
        this.onPage = null;
        this.onError = null;
    }

    private get currentChunk(): number {
        return Math.floor(this.pageIndex / PAGES_PER_CHUNK);
    }

    private deliver(chunk: GroupListChunk): void {
        const start = (this.pageIndex % PAGES_PER_CHUNK) * GROUPS_PAGE_SIZE;

        this.onPage?.(chunk.entries.slice(start, start + GROUPS_PAGE_SIZE), this.pageIndex, this.totalResults);
    }

    private synchronizeChunk(chunkIndex: number): void {
        if (this.syncing.has(chunkIndex)) return;
        if (this.totalResults >= 0 && chunkIndex > 0 && chunkIndex * CHUNK_SIZE >= this.totalResults) return;

        const requestId = ++this.lastRequestId;

        this.requests.set(requestId, chunkIndex);
        this.syncing.add(chunkIndex);
        this.request(requestId, this.listType, chunkIndex, CHUNK_SIZE, this.query, this.sortOrder);
    }

    /** The next chunk is asked for once the last-but-one page of this chunk is shown. */
    private prefetchNextChunk(): void {
        const chunkIndex = this.currentChunk;
        const pagesLeft = (chunkIndex + 1) * PAGES_PER_CHUNK - 1 - this.pageIndex;

        if (pagesLeft > 1 || this.totalResults < 0 || (chunkIndex + 1) * CHUNK_SIZE >= this.totalResults) return;

        const next = this.chunks.get(chunkIndex + 1);

        if (!next || this.isStale(next)) this.synchronizeChunk(chunkIndex + 1);
    }

    private isStale(chunk: GroupListChunk): boolean {
        return performance.now() - chunk.synchronizedAt > STALE_AFTER_MS;
    }

    private trimCache(): void {
        if (this.chunks.size <= MAX_CACHED_CHUNKS) return;

        let farthest = -1;
        let farthestDistance = -1;

        for (const chunkIndex of this.chunks.keys()) {
            const distance = Math.abs(chunkIndex - this.currentChunk);

            if (distance > farthestDistance) {
                farthestDistance = distance;
                farthest = chunkIndex;
            }
        }

        this.chunks.delete(farthest);
    }
}
