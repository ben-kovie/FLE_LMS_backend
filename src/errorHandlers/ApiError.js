export default class ApiError extends Error {
  constructor(message, statusCode) {

    // Handle reversed arguments automatically
    if (typeof message === "number") {
      [statusCode, message] = [message, statusCode]
    }

    super(message)

    this.statusCode = statusCode || 500
    this.status =
      `${this.statusCode}`.startsWith("4") ? "fail" : "error"

    Error.captureStackTrace(this, this.constructor)
  }
}