import { errorHandler } from "../errors/errorHandler.js";

//function to eliminate the try catch block and handle errors//
const tryCatchHandler = (handler) => {
  return async (req, res, next) => {
    try {
      await handler(req, res, next);
    } catch (error) {
      errorHandler(error, req, res, next);
    }
  };
};

export { tryCatchHandler };
