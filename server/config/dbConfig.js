import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || "";
    const parsedDbName = uri.split("?")[0].split("/").pop();
    const options =
      parsedDbName && Buffer.byteLength(parsedDbName, "utf8") > 38
        ? { dbName: "docusaathi" }
        : {};

    const conn = await mongoose.connect(uri, options);
    console.log(`SGS DB CONNECTION SUCCESS : ${conn.connection.name}`.bgGreen);
  } catch (error) {
    console.log(error);
    console.log(`SGS DB CONNECTION FAILED ${error.message}`.bgRed);
  }
};

export default connectDB;
