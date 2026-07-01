// =========================================
// FILE: src/middlewares/validateMiddleware.js
// PURPOSE: Generic middleware factory that validates req.body, req.params,
//          or req.query against a given Joi schema. If validation fails,
//          it throws an AppError with a 400 status and the list of issues.
// =========================================

import AppError from "../utils/AppError.js";

/**
 * @param {import('joi').Schema} schema - Joi schema to validate against
 * @param {"body"|"params"|"query"} source - which part of the request to validate
 */
const validate = (schema, source = "body") => (req, res, next) => {
  const { error, value } = schema.validate(req[source], {
    abortEarly: false, // collect ALL validation errors, not just the first
    stripUnknown: true, // remove fields that aren't defined in the schema
  });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return next(new AppError("Validation failed", 400, errors));
  }

  // Replace the original data with the validated/sanitized version
  req[source] = value;
  next();
};

export default validate;
