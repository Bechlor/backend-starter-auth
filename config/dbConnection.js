import mongoose from "mongoose";

export const connectDB = () => {
  const URI = process.env.MONGO_URI;
  mongoose
    .connect(URI, {
      serverSelectionTimeoutMS: 150000,
    })
    .then(() => {
      console.log("Database connected successfully");
    })
    .catch((error) => {
      console.log(error);
    });
};

//disconnect db connection//

process.on("SIGINT", () => {
  console.log("Closing server");
  disconnectDB();
  process.exit();
});

//close server connection//
process.on("exit", () => {
  console.log("Server closed");
});

export const disconnectDB = () => {
  mongoose.disconnect();
  console.log("Database disconnected successfully");
};
