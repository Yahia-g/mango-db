const path = require("path");
const express = require("express");
const courseRouter = require("./routes/courseRouter");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/courses", courseRouter);

module.exports = app;
