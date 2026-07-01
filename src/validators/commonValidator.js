// =========================================
// FILE: src/validators/commonValidator.js
// PURPOSE: Reusable Joi schemas shared across multiple resources
//          (validating route params like :id, and pagination query params).
// =========================================

import Joi from "joi";

// Validates a single numeric :id route parameter
export const idParamSchema = Joi.object({
  id: Joi.number().integer().positive().required().messages({
    "number.base": "id must be a number",
    "number.integer": "id must be an integer",
    "number.positive": "id must be a positive number",
    "any.required": "id is required",
  }),
});

// Validates a :boardId route parameter (used by nested list/task routes)
export const boardIdParamSchema = Joi.object({
  boardId: Joi.number().integer().positive().required().messages({
    "number.base": "boardId must be a number",
    "number.integer": "boardId must be an integer",
    "number.positive": "boardId must be a positive number",
    "any.required": "boardId is required",
  }),
});

// Validates a :listId route parameter (used by nested task routes)
export const listIdParamSchema = Joi.object({
  listId: Joi.number().integer().positive().required().messages({
    "number.base": "listId must be a number",
    "number.integer": "listId must be an integer",
    "number.positive": "listId must be a positive number",
    "any.required": "listId is required",
  }),
});

// Validates common pagination query params: ?page=1&limit=10
export const paginationQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});
