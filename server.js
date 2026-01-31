const express = require("express");
const mongoose = require("mongoose");
const Student = require("./models/Student");

const app = express();
app.use(express.json());
app.use(express.static("public"));

mongoose.connect("mongodb://localhost:27017/studentApp")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// CREATE
app.post("/students", async (req, res) => {
    const student = new Student(req.body);
    const result = await student.save();
    res.send(result);
});

// READ
app.get("/students", async (req, res) => {
    const students = await Student.find();
    res.send(students);
});

// DELETE
app.delete("/students/:id", async (req, res) => {
    const id = req.params.id;
    const result = await Student.deleteOne({ _id: id });
    res.send(result);
});

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000/");
});
