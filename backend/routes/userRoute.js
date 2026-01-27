import express from "express";
import { getOtherUsers, login, logout, register } from "../controllers/userController.js";
import isAuthenticated from "../middleware/isAuthenticated.js";
import { validateRegisterRequest, validateLoginRequest } from "../middleware/validateRequest.js";

const router = express.Router();

router.route("/register").post(validateRegisterRequest, register);
router.route("/login").post(validateLoginRequest, login);
router.route("/logout").get(logout);
router.route("/").get(isAuthenticated,getOtherUsers);

export default router;