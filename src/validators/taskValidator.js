// =========================================
// FILE: src/validators/taskValidator.js
// PURPOSE: Joi schemas for creating, updating, filtering, and
//          searching tasks.
// =========================================

import Joi from "joi";

// Allowed values must match the PostgreSQL ENUM exactly
const STATUS_VALUES = ["Pending", "In Progress", "Done"];

export const createTaskSchema = Joi.object({
  title: Joi.string().min(2).max(200).required().messages({
    "string.empty": "Title is required",
    "string.min": "Title must be at least 2 characters long",
    "string.max": "Title must be at most 200 characters long",
  }),
  description: Joi.string().max(2000).allow("", null).optional(),
  status: Joi.string()
    .valid(...STATUS_VALUES)
    .optional()
    .messages({
      "any.only": `status must be one of: ${STATUS_VALUES.join(", ")}`,
    }),
  list_id: Joi.number().integer().positive().required().messages({
    "any.required": "list_id is required",
    "number.base": "list_id must be a number",
    "number.positive": "list_id must be a positive number",
  }),
});

export const updateTaskSchema = Joi.object({
  title: Joi.string().min(2).max(200).optional(),
  description: Joi.string().max(2000).allow("", null).optional(),
  status: Joi.string()
    .valid(...STATUS_VALUES)
    .optional()
    .messages({
      "any.only": `status must be one of: ${STATUS_VALUES.join(", ")}`,
    }),
  list_id: Joi.number().integer().positive().optional(),
}).min(1);

// Validates query params for GET /tasks (filtering, searching, pagination)
export const taskQuerySchema = Joi.object({
  status: Joi.string()
    .valid(...STATUS_VALUES)
    .optional(),
  board_id: Joi.number().integer().positive().optional(),
  list_id: Joi.number().integer().positive().optional(),
  search: Joi.string().max(200).allow("").optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});
