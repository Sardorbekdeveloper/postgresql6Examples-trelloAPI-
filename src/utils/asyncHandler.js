// =========================================
// FILE: src/utils/asyncHandler.js
// PURPOSE: Wraps an async route handler so that any thrown error
//          or rejected promise is automatically passed to next(),
//          which forwards it to our global error handling middleware.
//          This means we don't need try/catch in every controller.
// =========================================

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
