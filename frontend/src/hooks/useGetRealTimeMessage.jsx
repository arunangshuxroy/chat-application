import { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setMessages, updateMessageStatus } from "../redux/messageSlice";
import { setTyping } from "../redux/userSlice";
import { getSocket } from "../services/socketService";

const useGetRealTimeMessage = () => {
    const { connected } = useSelector(store => store.socket);
    const { messages } = useSelector(store => store.message);
    const { selectedUser } = useSelector(store => store.user);
    const dispatch = useDispatch();

    // Use refs to avoid re-subscribing on every message change
    const messagesRef = useRef(messages);
    const selectedUserRef = useRef(selectedUser);

    useEffect(() => {
        messagesRef.current = messages;
    }, [messages]);

    useEffect(() => {
        selectedUserRef.current = selectedUser;
    }, [selectedUser]);

    useEffect(() => {
        const socket = getSocket();
        if (!socket || !connected) return;

        const handleNewMessage = (newMessage) => {
            if (!newMessage) return;
            const currentSelected = selectedUserRef.current;
            if (currentSelected &&
                (newMessage.senderId === currentSelected._id ||
                 newMessage.receiverId === currentSelected._id)) {
                const currentMessages = Array.isArray(messagesRef.current) ? messagesRef.current : [];
                dispatch(setMessages([...currentMessages, newMessage]));
            }
        };

        const handleTyping = ({ senderId }) => {
            const currentSelected = selectedUserRef.current;
            if (currentSelected && senderId === currentSelected._id) {
                dispatch(setTyping(true));
            }
        };

        const handleStopTyping = ({ senderId }) => {
            const currentSelected = selectedUserRef.current;
            if (currentSelected && senderId === currentSelected._id) {
                dispatch(setTyping(false));
            }
        };

        const handleMessagesSeen = ({ senderId }) => {
            // The other user saw our messages — mark all our sent messages to them as "seen"
            dispatch(updateMessageStatus({ senderId, status: 'seen' }));
        };

        socket.on("newMessage", handleNewMessage);
        socket.on("typing", handleTyping);
        socket.on("stopTyping", handleStopTyping);
        socket.on("messagesSeen", handleMessagesSeen);

        return () => {
            socket.off("newMessage", handleNewMessage);
            socket.off("typing", handleTyping);
            socket.off("stopTyping", handleStopTyping);
            socket.off("messagesSeen", handleMessagesSeen);
        };
    }, [connected, dispatch]);
};

export default useGetRealTimeMessage;