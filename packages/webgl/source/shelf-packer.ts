export interface PageArea {
  readonly page: number;
  readonly x: number;
  readonly y: number;
}

interface Shelf {
  readonly page: number;
  readonly y: number;
  readonly height: number;
  usedWidth: number;
}

const SHELF_STEP = 8;

export class ShelfPacker {
  readonly #pageSize: number;
  readonly #shelves: Shelf[] = [];
  readonly #usedHeights: number[];

  constructor(pageSize: number, pageCount: number) {
    this.#pageSize = pageSize;
    this.#usedHeights = Array.from({ length: pageCount }, () => 0);
  }

  get isEveryPageUsed(): boolean {
    return this.#usedHeights.every((usedHeight) => usedHeight > 0);
  }

  addPages(count: number): void {
    for (let page = 0; page < count; page += 1) this.#usedHeights.push(0);
  }

  pack(width: number, height: number): PageArea | undefined {
    const shelfHeight = Math.min(this.#pageSize, Math.ceil(height / SHELF_STEP) * SHELF_STEP);
    const shelf = this.#findShelf(width, shelfHeight) ?? this.#addShelf(shelfHeight);
    if (!shelf) return undefined;
    const x = shelf.usedWidth;
    shelf.usedWidth += width;
    return { page: shelf.page, x, y: shelf.y };
  }

  #findShelf(width: number, height: number): Shelf | undefined {
    return this.#shelves.find((shelf) => shelf.height === height && shelf.usedWidth + width <= this.#pageSize);
  }

  #addShelf(height: number): Shelf | undefined {
    const page = this.#usedHeights.findIndex((usedHeight) => usedHeight + height <= this.#pageSize);
    if (page < 0) return undefined;
    const y = this.#usedHeights[page] ?? 0;
    this.#usedHeights[page] = y + height;
    const shelf: Shelf = { page, y, height, usedWidth: 0 };
    this.#shelves.push(shelf);
    return shelf;
  }
}
