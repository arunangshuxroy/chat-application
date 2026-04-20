import { Conversation } from "../models/conversationModel.js";
import { Message } from "../models/messageModel.js";
import { getReceiverSocketId, io } from "../socket/socket.js";

const MAX_FILE_SIZE = 500 * 1024; // 500 KB

export const sendMessage = async (req, res) => {
    try {
        const senderId = req.id;
        const receiverId = req.params.id;
        const { message, file, isGhost, scheduledAt } = req.body;

        if ((!message && !file) || !senderId || !receiverId) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Validate file size if present
        if (file?.data) {
            const sizeInBytes = Buffer.byteLength(file.data, 'base64');
            if (sizeInBytes > MAX_FILE_SIZE) {
                return res.status(400).json({ error: `File too large. Maximum size is ${MAX_FILE_SIZE / 1024}KB` });
            }
        }

        let gotConversation = await Conversation.findOne({
            participants: { $all: [senderId, receiverId] },
        });

        if (!gotConversation) {
            gotConversation = await Conversation.create({
                participants: [senderId, receiverId]
            });
        }

        let status = 'sent';
        if (scheduledAt) {
            status = 'scheduled';
        }
        const msgData = { senderId, receiverId, status };
        if (scheduledAt) msgData.scheduledAt = scheduledAt;
        if (message) msgData.message = message;
        if (isGhost) msgData.isGhost = true;
        if (file?.data) {
            msgData.file = {
                data: file.data,
                fileName: file.fileName,
                fileType: file.fileType,
                fileSize: file.fileSize
            };
        }

        const newMessage = await Message.create(msgData);

        if (newMessage) {
            gotConversation.messages.push(newMessage._id);
        }

        await Promise.all([gotConversation.save(), newMessage.save()]);

        if (status !== 'scheduled') {
            // SOCKET IO — real-time delivery to RECEIVER
            const receiverSocketId = getReceiverSocketId(receiverId);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("newMessage", newMessage);
            }

            // Also emit to SENDER so other tabs/devices get the message
            const senderSocketId = getReceiverSocketId(senderId);
            if (senderSocketId) {
                io.to(senderSocketId).emit("newMessageSent", newMessage);
            }
        }

        return res.status(201).json({ success: true, newMessage });
    } catch (error) {
        console.error('Error in sendMessage:', error);
        return res.status(500).json({ error: 'Server error while sending message', details: error.message });
    }
};

export const getMessage = async (req, res) => {
    try {
        const receiverId = req.params.id;
        const senderId = req.id;
        const conversation = await Conversation.findOne({
            participants: { $all: [senderId, receiverId] }
        }).populate("messages");

        return res.status(200).json(conversation?.messages || []);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ error: 'Server error while fetching messages', details: error.message });
    }
};

// Mark messages as seen
export const markAsSeen = async (req, res) => {
    try {
        const receiverId = req.id;           // current user (viewer)
        const senderId = req.params.id;      // other user whose messages we're viewing

        const result = await Message.updateMany(
            { senderId, receiverId, status: { $ne: "seen" } },
            { $set: { status: "seen" } }
        );

        // Notify sender in real-time that their messages were seen
        const senderSocketId = getReceiverSocketId(senderId);
        if (senderSocketId) {
            io.to(senderSocketId).emit("messagesSeen", { byUserId: receiverId });
        }

        return res.status(200).json({ success: true, modifiedCount: result.modifiedCount });
    } catch (error) {
        console.error('Error in markAsSeen:', error);
        return res.status(500).json({ error: 'Server error' });
    }
};

// Get unread message counts for all conversations of the logged-in user
export const getUnreadCounts = async (req, res) => {
    try {
        const userId = req.id;
        const counts = await Message.aggregate([
            { $match: { receiverId: new (await import('mongoose')).default.Types.ObjectId(userId), status: { $ne: "seen" } } },
            { $group: { _id: "$senderId", count: { $sum: 1 } } }
        ]);
        // Return as { senderId: count }
        const result = {};
        counts.forEach(c => { result[c._id.toString()] = c.count; });
        return res.status(200).json(result);
    } catch (error) {
        console.error('Error in getUnreadCounts:', error);
        return res.status(500).json({ error: 'Server error' });
    }
};

export const editMessage = async (req, res) => {
    try {
        const messageId = req.params.id;
        const senderId = req.id;
        const { message } = req.body;

        const msg = await Message.findById(messageId);
        if (!msg) return res.status(404).json({ error: 'Message not found' });
        if (msg.senderId.toString() !== senderId) return res.status(403).json({ error: 'Unauthorized to edit this message' });

        msg.message = message;
        msg.isEdited = true;
        await msg.save();

        const receiverSocketId = getReceiverSocketId(msg.receiverId.toString());
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("messageEdited", msg);
        }
        const senderSocketId = getReceiverSocketId(senderId);
        if (senderSocketId) {
            io.to(senderSocketId).emit("messageEdited", msg);
        }

        return res.status(200).json({ success: true, message: msg });
    } catch (error) {
        console.error('Error in editMessage:', error);
        return res.status(500).json({ error: 'Server error' });
    }
};

export const deleteMessage = async (req, res) => {
    try {
        const messageId = req.params.id;
        const senderId = req.id;

        const msg = await Message.findById(messageId);
        if (!msg) return res.status(404).json({ error: 'Message not found' });
        if (msg.senderId.toString() !== senderId) return res.status(403).json({ error: 'Unauthorized to delete this message' });

        msg.isDeleted = true;
        msg.message = '';
        msg.file = { data: null, fileName: null, fileType: null, fileSize: null };
        await msg.save();

        const receiverSocketId = getReceiverSocketId(msg.receiverId.toString());
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("messageDeleted", msg);
        }
        const senderSocketId = getReceiverSocketId(senderId);
        if (senderSocketId) {
            io.to(senderSocketId).emit("messageDeleted", msg);
        }

        return res.status(200).json({ success: true, message: msg });
    } catch (error) {
        console.error('Error in deleteMessage:', error);
        return res.status(500).json({ error: 'Server error' });
    }
};

export const translateMessage = async (req, res) => {
    try {
        const { text, targetLang } = req.body;
        if (!text || !targetLang) return res.status(400).json({ error: 'Missing text or targetLang' });

        const axios = (await import('axios')).default;
        const response = await axios.get(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=autodetect|${targetLang}`);
        
        if (response.data && response.data.responseData) {
            return res.status(200).json({ translatedText: response.data.responseData.translatedText });
        }
        return res.status(500).json({ error: 'Translation failed' });
    } catch (error) {
        console.error('Error in translateMessage:', error);
        return res.status(500).json({ error: 'Server error during translation' });
    }
};