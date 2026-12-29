interface CountedPage {
  readonly total: number;
  readonly pageSize: number;
}

export const countPages = ({ pageSize, total }: CountedPage): number => Math.ceil(total / Math.max(1, pageSize));
