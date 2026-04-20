import { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setMessages, updateMessageStatus, incrementUnread, updateMessageInStore } from "../redux/messageSlice";
import { setTyping, setTypingSpeed } from "../redux/userSlice";
import { getSocket } from "../services/socketService";

const useGetRealTimeMessage = () => {
    const { connected } = useSelector(store => store.socket);
    const { messages } = useSelector(store => store.message);
    const { selectedUser, authUser } = useSelector(store => store.user);
    const dispatch = useDispatch();

    // Use refs to avoid re-subscribing on every message change
    const messagesRef = useRef(messages);
    const selectedUserRef = useRef(selectedUser);
    const authUserRef = useRef(authUser);

    useEffect(() => { messagesRef.current = messages; }, [messages]);
    useEffect(() => { selectedUserRef.current = selectedUser; }, [selectedUser]);
    useEffect(() => { authUserRef.current = authUser; }, [authUser]);

    useEffect(() => {
        const socket = getSocket();
        if (!socket || !connected) return;

        // Helper: check if a message belongs to the currently viewed conversation
        const belongsToCurrentConversation = (msg) => {
            const currentSelected = selectedUserRef.current;
            const currentAuth = authUserRef.current;
            if (!currentSelected || !currentAuth) return false;

            // Message must be between authUser and selectedUser (either direction)
            const isSentByMe = msg.senderId === currentAuth._id && msg.receiverId === currentSelected._id;
            const isSentToMe = msg.senderId === currentSelected._id && msg.receiverId === currentAuth._id;
            return isSentByMe || isSentToMe;
        };

        // Helper: add a message to the current conversation with duplicate check
        const addMessageToConversation = (newMessage) => {
            const currentMessages = Array.isArray(messagesRef.current) ? messagesRef.current : [];
            const isDuplicate = currentMessages.some(m => m._id === newMessage._id);
            if (!isDuplicate) {
                dispatch(setMessages([...currentMessages, newMessage]));
            }
        };

        // Received a message FROM someone else
        const handleNewMessage = (newMessage) => {
            if (!newMessage) return;

            // Only add to the visible conversation if it belongs there
            if (belongsToCurrentConversation(newMessage)) {
                addMessageToConversation(newMessage);
            } else {
                // Message is from a different user — increment unread count
                dispatch(incrementUnread(newMessage.senderId));
            }
        };

        // Our own sent message confirmed via socket (for multi-tab/device sync)
        const handleNewMessageSent = (newMessage) => {
            if (!newMessage) return;
            // Only add if it belongs to the current conversation
            if (belongsToCurrentConversation(newMessage)) {
                addMessageToConversation(newMessage);
            }
        };

        const handleTyping = ({ senderId, speed }) => {
            const currentSelected = selectedUserRef.current;
            if (currentSelected && senderId === currentSelected._id) {
                dispatch(setTyping(true));
                dispatch(setTypingSpeed(speed || 'normal'));
            }
        };

        const handleStopTyping = ({ senderId }) => {
            const currentSelected = selectedUserRef.current;
            if (currentSelected && senderId === currentSelected._id) {
                dispatch(setTyping(false));
                dispatch(setTypingSpeed('normal'));
            }
        };

        const handleMessagesSeen = ({ byUserId }) => {
            dispatch(updateMessageStatus({ senderId: byUserId, status: 'seen' }));
        };

        const handleMessageUpdate = (updatedMessage) => {
            if (!updatedMessage) return;
            if (belongsToCurrentConversation(updatedMessage)) {
                dispatch(updateMessageInStore(updatedMessage));
            }
        };

        socket.on("newMessage", handleNewMessage);
        socket.on("newMessageSent", handleNewMessageSent);
        socket.on("typing", handleTyping);
        socket.on("stopTyping", handleStopTyping);
        socket.on("messagesSeen", handleMessagesSeen);
        socket.on("messageEdited", handleMessageUpdate);
        socket.on("messageDeleted", handleMessageUpdate);

        return () => {
            socket.off("newMessage", handleNewMessage);
            socket.off("newMessageSent", handleNewMessageSent);
            socket.off("typing", handleTyping);
            socket.off("stopTyping", handleStopTyping);
            socket.off("messagesSeen", handleMessagesSeen);
            socket.off("messageEdited", handleMessageUpdate);
            socket.off("messageDeleted", handleMessageUpdate);
        };
    }, [connected, dispatch]);
};

export default useGetRealTimeMessage;