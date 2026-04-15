class ValidationError extends Error {
  constructor(message, httpStatus, errorData, count, status) {
    super(message);
    this.message = message;
    this.httpStatus = httpStatus || 400;
    this.count = count || 0;
    this.data = errorData || null;
    this.status = status || 0;
  }
}

export default ValidationError;
