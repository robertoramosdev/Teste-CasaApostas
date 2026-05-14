export interface PaginateOptions {
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    lastPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export function paginate<T>(
  items: T[],
  total: number,
  options: PaginateOptions
): PaginatedResult<T> {
  const page = options.page && options.page > 0 ? options.page : 1;
  const limit = options.limit && options.limit > 0 ? options.limit : 10;
  
  const lastPage = Math.ceil(total / limit);

  return {
    data: items,
    meta: {
      total,
      page,
      lastPage,
      hasNextPage: page < lastPage,
      hasPreviousPage: page > 1,
    },
  };
}