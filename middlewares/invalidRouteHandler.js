import { send_Response } from "./httpResponse.js";

//handle invalid api route//
const handle_InvalidRoute = async (req, res, next) => {
  const requestedUrl = req.originalUrl;
  req.httpStatus = 405;
  req.statusCode = 0;
  req.message = "url_not_exists";
  req.data = { url: requestedUrl };
  req.count = 0;
  await send_Response(req, res, next);
};

export { handle_InvalidRoute };
