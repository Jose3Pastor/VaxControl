import express from "express";
import * as userCtrl from "../controllers/UserController.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Pública: ponto de entrada da autenticação.
router.post("/login", userCtrl.loginUser);

// Gestão de usuários: restrita a administradores.
router.post("/register", requireAuth, requireAdmin, userCtrl.createUser);
router.get("/", requireAuth, requireAdmin, userCtrl.getUsers);
router.get("/:id", requireAuth, requireAdmin, userCtrl.getUserById);
router.put("/:id", requireAuth, requireAdmin, userCtrl.updateUser);
router.delete("/:id", requireAuth, requireAdmin, userCtrl.deleteUser);

export default router;
