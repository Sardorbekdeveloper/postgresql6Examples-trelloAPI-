// =========================================
// FILE: src/validators/boardValidator.js
// PURPOSE: Joi schemas for creating and updating boards.
// =========================================

import Joi from "joi";

export const createBoardSchema = Joi.object({
  title: Joi.string().min(2).max(150).required().messages({
    "string.empty": "Title is required",
    "string.min": "Title must be at least 2 characters long",
    "string.max": "Title must be at most 150 characters long",
  }),
  description: Joi.string().max(2000).allow("", null).optional(),
});

export const updateBoardSchema = Joi.object({
  title: Joi.string().min(2).max(150).optional(),
  description: Joi.string().max(2000).allow("", null).optional(),
}).min(1);
