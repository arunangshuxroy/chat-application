import React, { useState, useRef } from 'react'
import { IoSend } from "react-icons/io5";
import { GrAttachment } from "react-icons/gr";
import { BsEmojiSmile } from "react-icons/bs";
import { IoClose } from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import { setMessages } from '../redux/messageSlice';
import toast from 'react-hot-toast';
import axiosInstance from '../services/axiosConfig';
import { getSocket } from '../services/socketService';

const MAX_FILE_SIZE = 10 * 1024; // 10 KB
const ALLOWED_TYPES = [
    'application/pdf',
    'text/plain',
    'image/png', 'image/jpeg', 'image/gif', 'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const EMOJI_LIST = ['😀','😂','😍','🥰','😎','🔥','👍','❤️','😢','🎉','💯','🤔','😅','👋','✨','🙏','💪','😭','🥳','😊'];

const SendInput = () => {
    const [message, setMessage] = useState("");
    const [fileAttachment, setFileAttachment] = useState(null);
    const [showEmoji, setShowEmoji] = useState(false);
    const dispatch = useDispatch();
    const { selectedUser } = useSelector(store => store.user);
    const { messages } = useSelector(store => store.message);
    const typingTimeoutRef = useRef(null);
    const fileInputRef = useRef(null);

    const handleTyping = (e) => {
        const val = e.target.value;
        setMessage(val);

        if (!selectedUser?._id) return;
        const socket = getSocket();
        if (!socket) return;

        socket.emit('typing', { receiverId: selectedUser._id });

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            socket.emit('stopTyping', { receiverId: selectedUser._id });
        }, 1500);
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > MAX_FILE_SIZE) {
            toast.error(`File too large! Max size is ${MAX_FILE_SIZE / 1024}KB. Your file: ${(file.size / 1024).toFixed(1)}KB`);
            return;
        }
        if (!ALLOWED_TYPES.includes(file.type)) {
            toast.error('Unsupported file type. Allowed: PDF, TXT, PNG, JPG, GIF, WEBP, DOC, DOCX');
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            const base64 = reader.result.split(',')[1]; // strip data:...;base64, prefix
            setFileAttachment({
                data: base64,
                fileName: file.name,
                fileType: file.type,
                fileSize: file.size
            });
        };
        reader.readAsDataURL(file);
        // Reset input so same file can be re-selected
        e.target.value = null;
    };

    const removeFile = () => setFileAttachment(null);

    const addEmoji = (emoji) => {
        setMessage(prev => prev + emoji);
        setShowEmoji(false);
    };

    const onSubmitHandler = async (e) => {
        e.preventDefault();
        if (!selectedUser?._id || (!message.trim() && !fileAttachment)) return;

        const socket = getSocket();
        if (socket) socket.emit('stopTyping', { receiverId: selectedUser._id });
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

        try {
            const payload = {};
            if (message.trim()) payload.message = message;
            if (fileAttachment) payload.file = fileAttachment;

            const response = await axiosInstance.post(`/api/v1/message/send/${selectedUser._id}`, payload);

            if (!response?.data) throw new Error('Invalid response from server');

            const currentMessages = Array.isArray(messages) ? messages : [];
            dispatch(setMessages([...currentMessages, response.data.newMessage]));
        } catch (error) {
            console.error('Error sending message:', error);
            const msg = error.response?.data?.error || 'Failed to send message';
            toast.error(msg);
        }
        setMessage("");
        setFileAttachment(null);
    };

    return (
        <div className='px-4 my-3'>
            {/* File preview bar */}
            {fileAttachment && (
                <div className='flex items-center gap-2 mb-2 bg-zinc-700 rounded-lg px-3 py-2 text-white text-sm'>
                    <GrAttachment className='text-green-400' />
                    <span className='flex-1 truncate'>{fileAttachment.fileName}</span>
                    <span className='text-xs text-gray-400'>({(fileAttachment.fileSize / 1024).toFixed(1)}KB)</span>
                    <button onClick={removeFile} className='hover:text-red-400'><IoClose size={18} /></button>
                </div>
            )}

            <form onSubmit={onSubmitHandler}>
                <div className='w-full relative flex items-center gap-2'>
                    {/* Emoji button */}
                    <div className='relative'>
                        <button type="button" onClick={() => setShowEmoji(!showEmoji)} className='text-gray-400 hover:text-yellow-400 text-xl'>
                            <BsEmojiSmile />
                        </button>
                        {showEmoji && (
                            <div className='absolute bottom-10 left-0 bg-zinc-800 border border-zinc-600 rounded-lg p-2 grid grid-cols-5 gap-1 z-50 shadow-lg'>
                                {EMOJI_LIST.map((emoji, i) => (
                                    <button key={i} type="button" onClick={() => addEmoji(emoji)}
                                        className='text-xl hover:bg-zinc-700 rounded p-1 transition-colors'>
                                        {emoji}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* File attach button */}
                    <button type="button" onClick={() => fileInputRef.current?.click()} className='text-gray-400 hover:text-blue-400 text-lg'>
                        <GrAttachment />
                    </button>
                    <input ref={fileInputRef} type="file" className='hidden' onChange={handleFileSelect}
                        accept=".pdf,.txt,.png,.jpg,.jpeg,.gif,.webp,.doc,.docx" />

                    {/* Message input */}
                    <div className='flex-1 relative'>
                        <input
                            value={message}
                            onChange={handleTyping}
                            type="text"
                            placeholder={fileAttachment ? 'Add a caption (optional)...' : 'Send a message...'}
                            className='border text-sm rounded-lg block w-full p-3 border-zinc-500 bg-gray-600 text-white'
                        />
                        <button type="submit" className='absolute flex inset-y-0 end-0 items-center pr-4 text-gray-400 hover:text-white'>
                            <IoSend />
                        </button>
                    </div>
                </div>
            </form>
        </div>
    )
}

export default SendInput