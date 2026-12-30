const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const app = require("./app");

// Locally the settings come from .env. In Docker and on Railway there is no
// .env file, because the platform sets the environment variables itself.
const envFile = path.join(__dirname, ".env");
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

const PORT = process.env.PORT || 5000;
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

app.listen(PORT, "0.0.0.0", () => {
  console.log(`server running on port ${PORT}`);
});
