import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/database.js";
import userRoute from "./routes/userRoute.js";
import messageRoute from "./routes/messageRoute.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import cron from "node-cron";
import { app, server, io, getReceiverSocketId } from "./socket/socket.js";
import { Message } from "./models/messageModel.js";

// Resolve .env relative to this file's directory (works regardless of cwd)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

// Connect to database
connectDB();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// CORS — use CLIENT_URL from env in production, allow localhost in dev
const allowedOrigins = process.env.CLIENT_URL
    ? [process.env.CLIENT_URL]
    : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://localhost:3099', 'http://localhost:4000'];

const corsOption = {
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['set-cookie']
};
app.use(cors(corsOption));

// API Routes
app.use("/api/v1/user", userRoute);
app.use("/api/v1/message", messageRoute);

// Health check
app.get("/health", (_req, res) => res.json({ status: "ok" }));

// ---------- Serve frontend in production ----------
if (process.env.NODE_ENV === 'production') {
    const frontendBuild = path.join(__dirname, '..', 'frontend', 'build');
    app.use(express.static(frontendBuild));
    // Any route that doesn't match API → serve React app
    app.get('*', (_req, res) => {
        res.sendFile(path.join(frontendBuild, 'index.html'));
    });
}

// ---------- Message Scheduler ----------
cron.schedule('* * * * *', async () => {
    try {
        const now = new Date();
        const pendingMessages = await Message.find({
            status: 'scheduled',
            scheduledAt: { $lte: now }
        });

        if (pendingMessages.length > 0) {
            console.log(`Sending ${pendingMessages.length} scheduled messages...`);
            for (let msg of pendingMessages) {
                msg.status = 'sent';
                await msg.save();

                const receiverSocketId = getReceiverSocketId(msg.receiverId.toString());
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("newMessage", msg);
                }
                const senderSocketId = getReceiverSocketId(msg.senderId.toString());
                if (senderSocketId) {
                    io.to(senderSocketId).emit("newMessageSent", msg);
                }
            }
        }
    } catch (error) {
        console.error("Error in message scheduler:", error);
    }
});

const PORT = process.env.PORT || 8080;

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT} [${process.env.NODE_ENV || 'development'}]`);
});

