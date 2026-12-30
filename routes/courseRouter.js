const express = require("express");
const router = express.Router();
const Courses = require("../models/course.js");

router.post("/", async (req, res) => {
  const newCourse = await Courses.create(req.body);
  res.status(201).send(newCourse);
});

router.get("/", async (req, res) => {
  const allCourses = await Courses.find();
  res.send(allCourses);
});

router.put("/:title", async (req, res) => {
  const result = await Courses.updateOne({ title: req.params.title }, { $set: req.body });
  if (result.matchedCount === 0) {
    return res.status(404).json({ message: "Course not found" });
  }
  res.json({ message: "Course updated successfully" });
});

router.delete("/:title", async (req, res) => {
  const result = await Courses.deleteOne({ title: req.params.title });
  if (result.deletedCount === 0) {
    return res.status(404).json({ message: "Course not found" });
  }
  res.json({ message: "Course deleted successfully" });
});

module.exports = router;