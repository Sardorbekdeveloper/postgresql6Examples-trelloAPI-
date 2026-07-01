// =========================================
// FILE: src/validators/listValidator.js
// PURPOSE: Joi schemas for creating and updating lists.
// =========================================

import Joi from "joi";

export const createListSchema = Joi.object({
  title: Joi.string().min(2).max(150).required().messages({
    "string.empty": "Title is required",
    "string.min": "Title must be at least 2 characters long",
    "string.max": "Title must be at most 150 characters long",
  }),
  board_id: Joi.number().integer().positive().required().messages({
    "any.required": "board_id is required",
    "number.base": "board_id must be a number",
    "number.positive": "board_id must be a positive number",
  }),
});

export const updateListSchema = Joi.object({
  title: Joi.string().min(2).max(150).optional(),
}).min(1);
