const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const courseRouter = require("./routes/courseRouter");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

process.loadEnvFile();
const uri = process.env.MONGO_URI;

const databaseConnect = async () => {
  try {
    await mongoose.connect(uri);
    console.log("connected to mongo");
  } catch (error) {
    console.log(error);
  }
};
databaseConnect();

app.use("/courses", courseRouter);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`server running on port ${PORT}`);
});