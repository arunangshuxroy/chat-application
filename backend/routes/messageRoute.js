import express from "express";
import { getMessage, sendMessage, markAsSeen, getUnreadCounts, editMessage, deleteMessage, translateMessage } from "../controllers/messageController.js";
import isAuthenticated from "../middleware/isAuthenticated.js";

const router = express.Router();

router.route("/send/:id").post(isAuthenticated, sendMessage);
router.route("/seen/:id").put(isAuthenticated, markAsSeen);
router.route("/unread").get(isAuthenticated, getUnreadCounts);
router.route("/edit/:id").put(isAuthenticated, editMessage);
router.route("/delete/:id").delete(isAuthenticated, deleteMessage);
router.route("/translate").post(isAuthenticated, translateMessage);
router.route("/:id").get(isAuthenticated, getMessage);

export default router;