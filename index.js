import express from "express";
import "dotenv/config.js";
import cors from "cors";
import { globalErrorHandler } from "./middlewares/globalErrorHandler.js";
import { handle_InvalidRoute } from "./middlewares/invalidRouteHandler.js";
import { logsHandler } from "./middlewares/logsHandler.js";
import * as db from "./config/dbConnection.js";
import initializeRoutes from "./routes/main.js";
import dns from "dns";

dns.setServers(["1.1.1.1", "8.8.8.8"]);

const app = express();

const PORT = process.env.PORT || 6002;

app.use(logsHandler);

app.use(cors());
app.use(express.json());
app.use(express.text());

// -testing endpoint-//
app.get("/", (req, res) => {
  res.send("Welcome");
});

app.use("/api", initializeRoutes);

//-global error handler-//
app.use(globalErrorHandler);

//--handle invalid api route--//
app.all("/*path", handle_InvalidRoute);

//-connect database-//
db.connectDB();

app.listen(PORT, () => {
  console.log(`SERVER STARTED ON ${PORT}`);
});
