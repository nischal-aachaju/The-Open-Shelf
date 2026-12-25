import { Router } from "express";
import { getStudents, getStudentsById,createStudent, updateStudent,deleteStudents } from "../controllers/studentControllers.js";
import { protect, authorize, validateOrigin } from "../middleware/authMiddleware.js";

const router = Router();

router.use(validateOrigin, protect, authorize("library_admin", "system_admin"));

router.get("/", getStudents);
router.get("/:id", getStudentsById);

router.post("/",createStudent);
router.put("/:id",updateStudent);

router.delete("/:id", deleteStudents);


export default router;