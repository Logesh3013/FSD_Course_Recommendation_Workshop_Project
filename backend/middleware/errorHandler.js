/**
 * Central Express error handler — returns JSON with status and message.
 */
export function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || err.statusCode || 500;
  const message =
    err.message || (status === 500 ? "Internal server error" : "Error");
  res.status(status).json({
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}

/** Creates an error with HTTP status for use with next(err). */
export function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}
