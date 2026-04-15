import fs from "fs";
import path from "path";
import crypto from "crypto";

const LOG_DIRECTORY = process.cwd();
const { DELETE_LOG_FILE_DAYS } = process.env;

// ✅ LOG LEVEL
const define_logLevel = () => {
  const logLevel = process.env.LOG_LEVEL;
  const validLevels = ["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"];
  return validLevels.includes(logLevel) ? logLevel : "INFO";
};
const logLevel = define_logLevel();

// 📁 Logs folder
const logDirectory = path.join(LOG_DIRECTORY, "logs");
if (!fs.existsSync(logDirectory)) {
  fs.mkdirSync(logDirectory, { recursive: true });
}

// 📄 File name
function getLogFileName() {
  const today = new Date().toISOString().split("T")[0];
  return `application-${today}.log`; // better for Loki
}

// 🔐 SAFE STRINGIFY (handles circular, bigint, undefined)
function safeStringify(obj) {
  const seen = new WeakSet();

  return JSON.stringify(obj, (key, value) => {
    // Handle BigInt
    if (typeof value === "bigint") {
      return value.toString();
    }

    // Handle circular
    if (typeof value === "object" && value !== null) {
      if (seen.has(value)) return "[Circular]";
      seen.add(value);
    }

    return value;
  });
}

// 🧠 Parse error stack
function parseErrorStack(error) {
  try {
    if (!error?.stack) return null;

    const stackLine = error.stack.split("\n")[1];
    const match = stackLine && stackLine.match(/\((.*):(\d+):(\d+)\)/);

    if (match) {
      return {
        file: match[1],
        line: Number(match[2]),
        column: Number(match[3]),
      };
    }
  } catch (e) {}

  return null;
}

// 🔥 CORE LOGGER (CRASH SAFE)
function logMessage(level, message, data = {}, error = null) {
  try {
    const timestamp = new Date().toISOString();
    const errorLocation = error ? parseErrorStack(error) : null;

    const logEntry = {
      timestamp,
      level: level.toUpperCase(),
      message,

      // Core fields (Grafana)
      service: "aqar-api",
      method: data.method || null,
      url: data.url || null,
      statusCode: data.statusCode || null,
      responseTime: data.responseTime || null,

      // Request
      requestId: data.requestId || null,
      ip: data.ip || null,
      userAgent: data.userAgent || null,
      userId: data.userId ? String(data.userId) : null,

      // Payload
      requestBody: data.requestBody || null,
      query: data.query || null,
      responseBody: data.responseBody || null,

      // Error
      errorMessage: data.errorMessage || null,
      ...(errorLocation && { errorLocation }),
    };

    const logFileName = path.join(logDirectory, getLogFileName());

    fs.appendFile(
      logFileName,
      safeStringify(logEntry) + "\n",
      (err) => {
        if (err) console.error("❌ Log write error:", err.message);
      }
    );
  } catch (err) {
    console.error("🔥 LOGGER FAILED:", err.message);
  }
}

// 🔥 LOGGER MIDDLEWARE (SAFE)
const logsHandler = (req, res, next) => {
  const start = Date.now();
  const requestId = crypto.randomUUID();

  req.requestId = requestId;

  const originalSend = res.send.bind(res);
  let responseBody;

  // Capture response
  res.send = (body) => {
    try {
      responseBody = body;
    } catch (e) {}
    return originalSend(body);
  };

  res.on("finish", () => {
    try {
      const duration = Date.now() - start;
      const statusCode = res.statusCode;

      // Only log errors (can change if needed)
      if (statusCode < 400) return;

      const logData = {
        requestId,
        method: req.method,
        url: req.originalUrl,
        statusCode,
        responseTime: duration,

        ip: req.ip || req.headers["x-forwarded-for"] || null,
        userAgent: req.headers["user-agent"] || null,

        requestBody: req.body,
        query: req.query,
        responseBody,

        userId: req?.loggedInUser?.userId || null,

        errorMessage:
          typeof responseBody === "string"
            ? responseBody
            : responseBody?.message || null,
      };

      logMessage("ERROR", "API Error", logData);
    } catch (err) {
      console.error("🔥 Middleware log error:", err.message);
    }
  });

  next();
};

// 🧹 DELETE OLD LOGS (SAFE)
const deleteOldLogFiles = () => {
  try {
    if (!DELETE_LOG_FILE_DAYS) return;

    const files = fs.readdirSync(logDirectory);
    const now = Date.now();

    files.forEach((file) => {
      try {
        const filePath = path.join(logDirectory, file);
        const stats = fs.statSync(filePath);

        const ageInDays = (now - stats.mtimeMs) / (1000 * 3600 * 24);

        if (ageInDays > Number(DELETE_LOG_FILE_DAYS)) {
          fs.unlinkSync(filePath);
          console.log(`🧹 Deleted log file: ${file}`);
        }
      } catch (err) {
        console.error("Delete file error:", err.message);
      }
    });
  } catch (err) {
    console.error("Delete logs failed:", err.message);
  }
};

setInterval(deleteOldLogFiles, 12 * 60 * 60 * 1000);

// 🧪 DEBUG
function debugLog(message) {
  if (logLevel === "DEBUG") {
    console.debug("[DEBUG]", message);
  }
}

// 🛑 GLOBAL CRASH HANDLER (VERY IMPORTANT)
process.on("uncaughtException", (err) => {
  console.error("💥 UNCAUGHT EXCEPTION:", err);
});

process.on("unhandledRejection", (err) => {
  console.error("💥 UNHANDLED PROMISE:", err);
});

export { logsHandler, logMessage, debugLog };