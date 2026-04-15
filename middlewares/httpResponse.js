import colors from "colors";
import { responseMessage } from "../utils/responseMessages.js";
import { tryCatchHandler } from "./tryCatchWrapper.js";

//--global function to send http response messages--//
const send_Response = tryCatchHandler(async (req, res) => {
  const lang = req.headers.lang || process.env.DEFAULT_LANGUAGE;
  const recieved_ResponseMessage = responseMessage(req.message, lang);
  const httpStatus = req.httpStatus;
  const message = recieved_ResponseMessage
    ? recieved_ResponseMessage
    : req.message;
  const count = req.count;
  const status = req.statusCode;
  const data = req.data || null;
  const responseData = {
    message,
    status,
    data,
    count,
  };

  //print message
  const printMsg = {
    msg: message,
    api: req.path,
    status: httpStatus,
    method: req.method,
    date: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
  };
  if (httpStatus.toString().startsWith("2")) {
    console.log(colors.green(printMsg));
  } else if (httpStatus.toString().startsWith("4")) {
    console.log(colors.yellow(printMsg));
  } else if (httpStatus.toString().startsWith("5")) {
    console.log(colors.red(printMsg));
  } else {
    console.log(colors.white(printMsg));
  }

  return res.status(httpStatus).send(responseData);
});

export { send_Response };
