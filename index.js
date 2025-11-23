import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";
import departmentsRouter from "./routes/departments.js";
import coursesRouter from "./routes/courses.js";
import subjectsRouter from "./routes/subjects.js";
import locationsRouter from "./routes/locations.js";
import usersRouter from "./routes/users.js";
import attendanceRouter from "./routes/attendance.js";
import sessionRoutes from "./routes/sessions.js";
import studentSubjects from "./routes/studentSubjects.js";
import lecturerRouter from "./routes/lecturer.js";
import studentRouter from "./routes/student.js";
import assistantRouter from "./routes/assistant.js";
import labRouter from "./routes/labs.js";
import eqiRouter from "./routes/equipment.js";
import manageRouter from "./routes/manage.js";
dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:3000",
  methods: "GET,POST,PUT,DELETE",
  credentials: true
}));

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use("/api/departments", departmentsRouter);
app.use("/api/courses", coursesRouter);
app.use("/api/subjects", subjectsRouter);
app.use("/api/locations", locationsRouter);
app.use("/api/users", usersRouter);
app.use("/api/attendance", attendanceRouter);
app.use("/api/sessions", sessionRoutes);
app.use("/api/student-subjects", studentSubjects);
app.use("/api/lecturer", lecturerRouter);
app.use("/api/student", studentRouter);
app.use("/api/assistant", assistantRouter);
app.use("/api/labs", labRouter);
app.use("/api/equipment", eqiRouter);
app.use("/api/manage", manageRouter);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
