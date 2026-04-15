import { debugLog } from "./logsHandler.js";
import { send_Response } from "./httpResponse.js";

const globalErrorHandler = async function (err, req, res, next) {
  const httpStatus = err.httpStatus;
  const errordata = err.data;
  const status = err.status;
  const count = err.count;
  const errorMessage = err.message;
  debugLog(err);
  if (httpStatus) {
    req.httpStatus = httpStatus;
    req.statusCode = status;
    req.message = errorMessage;
    req.data = errordata;
    req.count = count;
    await send_Response(req, res);
  } else {
    req.httpStatus = 500;
    req.statusCode = 0;
    req.message = errorMessage;
    req.data = null;
    req.count = 0;
    await send_Response(req, res);
  }
};

export { globalErrorHandler };
