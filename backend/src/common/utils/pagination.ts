export interface Pagination {
  page: number;
  limit: number;
  skip: number;
}

export function getPagination(
  pageInput?: string | number,
  limitInput?: string | number,
  defaultLimit = 24,
  maxLimit = 100,
): Pagination {
  const page = Math.max(1, Number(pageInput) || 1);
  const limit = Math.min(maxLimit, Math.max(1, Number(limitInput) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit };
}

export function paginationMeta(total: number, page: number, limit: number) {
  return {
    total,
    page,
    limit,
    pages: Math.max(1, Math.ceil(total / limit)),
    hasNext: page * limit < total,
    hasPrev: page > 1,
  };
}
