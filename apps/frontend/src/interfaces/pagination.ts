export interface Paginated<T> {
  data: T[];
  meta: {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export interface GetPaginatedPayload {
  page: number;
  take: number;
  order: 'ASC' | 'DESC';
  orderBy: string | null;
  search?: string;
  tags?: string[];
}
