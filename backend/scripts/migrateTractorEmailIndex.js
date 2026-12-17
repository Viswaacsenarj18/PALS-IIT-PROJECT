import dotenv from "dotenv";
import mongoose from "mongoose";
import Tractor from "../models/Tractor.js";

dotenv.config();

try {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required to migrate tractor indexes.");
  }

  await mongoose.connect(process.env.MONGO_URI);
  const indexes = await Tractor.collection.indexes();
  const legacyIndex = indexes.find(
    (index) =>
      index.unique &&
      index.key.email === 1 &&
      Object.keys(index.key).length === 1
  );

  if (legacyIndex) {
    await Tractor.collection.dropIndex(legacyIndex.name);
    console.log("Removed the obsolete unique tractor email index.");
  } else {
    console.log("No obsolete unique tractor email index found.");
  }
} catch (error) {
  console.error("Tractor email index migration failed:", error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
