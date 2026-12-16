import { Router } from "express";
import { getStudents, getStudentsById,createStudent, updateStudent,deleteStudents } from "../controllers/studentControllers.js";

const router = Router();

router.get("/", getStudents);
router.get("/:id", getStudentsById);

router.post("/",createStudent);
router.put("/:id",updateStudent);

router.delete("/:id", deleteStudents);


export default router;