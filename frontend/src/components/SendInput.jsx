import React, { useState } from 'react'
import { IoSend } from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import { setMessages } from '../redux/messageSlice';
import toast from 'react-hot-toast';
import { getSocket } from '../services/socketService';
import axiosInstance from '../services/axiosConfig';

const SendInput = () => {
    const [message, setMessage] = useState("");
    const dispatch = useDispatch();
    const { selectedUser } = useSelector(store => store.user);
    const { messages } = useSelector(store => store.message);
    const { connected } = useSelector(store => store.socket);

    const onSubmitHandler = async (e) => {
        e.preventDefault();
        if (!selectedUser?._id || !message.trim() || !connected) {
            if (!connected) {
                toast.error('Not connected to chat server');
            }
            return;
        }
        try {
            const response = await axiosInstance.post(`/api/v1/message/send/${selectedUser._id}`, { message });
            
            // Check if response exists and has data
            if (!response || !response.data) {
                throw new Error('Invalid response from server');
            }
            
            const currentMessages = Array.isArray(messages) ? messages : [];
            dispatch(setMessages([...currentMessages, response.data.newMessage]));
            
            // Get socket and emit message
            const socket = getSocket();
            if (socket) {
                socket.emit('newMessage', {
                    message: response.data.newMessage,
                    receiverId: selectedUser._id
                });
            }
        } catch (error) {
            console.error('Error sending message:', error);
            toast.error('Failed to send message');
        } 
        setMessage("");
    }
    return (
        <form onSubmit={onSubmitHandler} className='px-4 my-3'>
            <div className='w-full relative'>
                <input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    type="text"
                    placeholder='Send a message...'
                    className='border text-sm rounded-lg block w-full p-3 border-zinc-500 bg-gray-600 text-white'
                />
                <button type="submit" className='absolute flex inset-y-0 end-0 items-center pr-4'>
                    <IoSend />
                </button>
            </div>
        </form>
    )
}

export default SendInput