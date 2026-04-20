import { Server } from "socket.io";
import http from "http";
import express from "express";

const app = express();

const server = http.createServer(app);

// Dynamic CORS for socket.io — use CLIENT_URL in production
const allowedOrigins = process.env.CLIENT_URL
    ? [process.env.CLIENT_URL]
    : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://localhost:4000'];

const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        methods: ['GET', 'POST'],
        credentials: true,
        allowedHeaders: ['Content-Type', 'Authorization']
    },
    transports: ['websocket', 'polling'],
    allowEIO3: true
});

const userSocketMap = {}; // {userId->socketId}

export const getReceiverSocketId = (receiverId) => {
    return userSocketMap[receiverId];
}

io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    const userId = socket.handshake.query.userId;
    if (userId && userId !== 'undefined') {
        userSocketMap[userId] = socket.id;
        console.log(`User ${userId} mapped to socket ${socket.id}`);
    }

    // Emit online users to all clients
    io.emit('getOnlineUsers', Object.keys(userSocketMap));

    // Handle typing indicator (with speed)
    socket.on('typing', ({ receiverId, speed }) => {
        const receiverSocketId = userSocketMap[receiverId];
        if (receiverSocketId) {
            io.to(receiverSocketId).emit('typing', { senderId: userId, speed: speed || 'normal' });
        }
    });

    socket.on('stopTyping', ({ receiverId }) => {
        const receiverSocketId = userSocketMap[receiverId];
        if (receiverSocketId) {
            io.to(receiverSocketId).emit('stopTyping', { senderId: userId });
        }
    });

    // Handle message seen acknowledgment
    socket.on('messageSeen', ({ senderId: targetSenderId }) => {
        const senderSocketId = userSocketMap[targetSenderId];
        if (senderSocketId) {
            io.to(senderSocketId).emit('messagesSeen', { byUserId: userId });
        }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        console.log(`Socket ${socket.id} disconnected`);
        if (userId && userSocketMap[userId]) {
            delete userSocketMap[userId];
            io.emit('getOnlineUsers', Object.keys(userSocketMap));
        }
    });
});

export { app, io, server };

