// =========================================
// FILE: src/utils/pagination.js
// PURPOSE: Shared helper for turning ?page= and ?limit= query params
//          into safe SQL OFFSET/LIMIT values, and building consistent
//          pagination metadata for responses.
// =========================================

/**
 * Parses page/limit query params with safe defaults and bounds.
 * @param {object} query - req.query object
 * @returns {{ page: number, limit: number, offset: number }}
 */
export function getPaginationParams(query) {
  let page = parseInt(query.page, 10);
  let limit = parseInt(query.limit, 10);

  if (!Number.isInteger(page) || page < 1) page = 1;
  if (!Number.isInteger(limit) || limit < 1) limit = 10;
  if (limit > 100) limit = 100; // prevent clients from requesting huge pages

  const offset = (page - 1) * limit;

  return { page, limit, offset };
}

/**
 * Builds a pagination metadata object to attach to API responses.
 * @param {number} totalItems - Total number of rows matching the query
 * @param {number} page - Current page number
 * @param {number} limit - Items per page
 */
export function buildPaginationMeta(totalItems, page, limit) {
  const totalPages = Math.ceil(totalItems / limit) || 1;

  return {
    totalItems,
    totalPages,
    currentPage: page,
    itemsPerPage: limit,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}
