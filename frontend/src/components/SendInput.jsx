import React, { useState, useRef } from 'react'
import { IoSend } from "react-icons/io5";
import { GrAttachment } from "react-icons/gr";
import { BsEmojiSmile } from "react-icons/bs";
import { IoClose, IoTimeOutline, IoMicOutline, IoStopCircleOutline } from "react-icons/io5";
import { HiOutlinePencilAlt } from "react-icons/hi";
import { useDispatch, useSelector } from "react-redux";
import { setMessages } from '../redux/messageSlice';
import toast from 'react-hot-toast';
import axiosInstance from '../services/axiosConfig';
import { getSocket } from '../services/socketService';
import DrawingCanvas from './DrawingCanvas';

// ===== Magic 8-Ball =====
const MAGIC_8BALL_RESPONSES = [
    // Positive
    { text: "It is certain.", type: "positive" },
    { text: "It is decidedly so.", type: "positive" },
    { text: "Without a doubt.", type: "positive" },
    { text: "Yes — definitely.", type: "positive" },
    { text: "You may rely on it.", type: "positive" },
    { text: "As I see it, yes.", type: "positive" },
    { text: "Most likely.", type: "positive" },
    { text: "Outlook good.", type: "positive" },
    { text: "Yes.", type: "positive" },
    { text: "Signs point to yes.", type: "positive" },
    // Neutral
    { text: "Reply hazy, try again.", type: "neutral" },
    { text: "Ask again later.", type: "neutral" },
    { text: "Better not tell you now.", type: "neutral" },
    { text: "Cannot predict now.", type: "neutral" },
    { text: "Concentrate and ask again.", type: "neutral" },
    // Negative
    { text: "Don't count on it.", type: "negative" },
    { text: "My reply is no.", type: "negative" },
    { text: "My sources say no.", type: "negative" },
    { text: "Outlook not so good.", type: "negative" },
    { text: "Very doubtful.", type: "negative" },
];

const get8BallResponse = () => {
    return MAGIC_8BALL_RESPONSES[Math.floor(Math.random() * MAGIC_8BALL_RESPONSES.length)];
};

const MAX_FILE_SIZE = 500 * 1024; // 500 KB
const ALLOWED_TYPES = [
    'application/pdf',
    'text/plain',
    'image/png', 'image/jpeg', 'image/gif', 'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const EMOJI_LIST = [
    '😀','😂','😍','🥰','😎','🔥','👍','❤️','😢','🎉',
    '💯','🤔','😅','👋','✨','🙏','💪','😭','🥳','😊',
    '🤣','😘','🥺','😤','🤗','🫡','👀','💀','🫶','🤝',
    '🎶','🌟','💕','😈','🙌','🤩','😴','🤯','🥲','👏',
];

const SendInput = () => {
    const [message, setMessage] = useState("");
    const [fileAttachment, setFileAttachment] = useState(null);
    const [showEmoji, setShowEmoji] = useState(false);
    const [showCanvas, setShowCanvas] = useState(false);
    const [ghostMode, setGhostMode] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [showSchedule, setShowSchedule] = useState(false);
    const [scheduledAt, setScheduledAt] = useState("");
    
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);

    const dispatch = useDispatch();
    const { selectedUser, authUser } = useSelector(store => store.user);
    const { messages } = useSelector(store => store.message);
    const typingTimeoutRef = useRef(null);
    const fileInputRef = useRef(null);

    // Typing speed tracking
    const keystrokeTimes = useRef([]);

    const getTypingSpeed = () => {
        const now = Date.now();
        // Keep only keystrokes from the last 2 seconds
        keystrokeTimes.current = keystrokeTimes.current.filter(t => now - t < 2000);
        const count = keystrokeTimes.current.length;
        // chars per second
        const cps = count / 2;
        if (cps <= 1) return 'slow';
        if (cps <= 4) return 'normal';
        if (cps <= 8) return 'fast';
        return 'blazing';
    };

    const handleTyping = (e) => {
        const val = e.target.value;
        setMessage(val);

        if (!selectedUser?._id) return;
        const socket = getSocket();
        if (!socket) return;

        keystrokeTimes.current.push(Date.now());
        const speed = getTypingSpeed();

        socket.emit('typing', { receiverId: selectedUser._id, speed });

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            socket.emit('stopTyping', { receiverId: selectedUser._id });
            keystrokeTimes.current = [];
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

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            mediaRecorderRef.current.ondataavailable = (e) => {
                if (e.data.size > 0) audioChunksRef.current.push(e.data);
            };
            mediaRecorderRef.current.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                audioChunksRef.current = [];
                const reader = new FileReader();
                reader.onloadend = () => {
                    const base64 = reader.result.split(',')[1];
                    setFileAttachment({
                        data: base64,
                        fileName: `Voice_Message_${Date.now()}.webm`,
                        fileType: 'audio/webm',
                        fileSize: audioBlob.size
                    });
                };
                reader.readAsDataURL(audioBlob);
            };
            audioChunksRef.current = [];
            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Error accessing mic:", err);
            toast.error("Microphone access denied");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
            setIsRecording(false);
        }
    };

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

        // ===== Magic 8-Ball command =====
        const trimmed = message.trim();
        const is8BallCmd = trimmed.toLowerCase().startsWith('/8ball ');
        const eightBallQuestion = is8BallCmd ? trimmed.slice(6).trim() : null;

        try {
            const payload = {};
            if (is8BallCmd) {
                payload.message = `🎱 ${eightBallQuestion}`;
            } else if (message.trim()) {
                payload.message = message;
            }
            if (fileAttachment) payload.file = fileAttachment;
            if (ghostMode) payload.isGhost = true;
            if (scheduledAt) {
                const scheduleDate = new Date(scheduledAt);
                if (scheduleDate > new Date()) {
                    payload.scheduledAt = scheduleDate.toISOString();
                } else {
                    toast.error("Scheduled time must be in the future!");
                    return;
                }
            }

            const response = await axiosInstance.post(`/api/v1/message/send/${selectedUser._id}`, payload);

            if (!response?.data) throw new Error('Invalid response from server');

            const currentMessages = Array.isArray(messages) ? messages : [];
            let updatedMessages = [...currentMessages, response.data.newMessage];

            // If it was an 8-ball command, inject the bot response
            if (is8BallCmd) {
                const fortune = get8BallResponse();
                const botMessage = {
                    _id: `8ball_${Date.now()}`,
                    senderId: 'magic8ball_bot',
                    receiverId: authUser?._id,
                    message: fortune.text,
                    is8Ball: true,
                    eightBallType: fortune.type,
                    eightBallQuestion: eightBallQuestion,
                    createdAt: new Date().toISOString(),
                };
                updatedMessages = [...updatedMessages, botMessage];
            }

            dispatch(setMessages(updatedMessages));
        } catch (error) {
            console.error('Error sending message:', error);
            const msg = error.response?.data?.error || 'Failed to send message';
            toast.error(msg);
        }
        setMessage("");
        setFileAttachment(null);
        setScheduledAt("");
        setShowSchedule(false);
    };

    // Send drawing from canvas
    const handleDrawingSend = async (drawingFile) => {
        if (!selectedUser?._id) return;
        setShowCanvas(false);

        try {
            const payload = { file: drawingFile, message: '✍️ Handwritten note' };
            if (ghostMode) payload.isGhost = true;

            const response = await axiosInstance.post(`/api/v1/message/send/${selectedUser._id}`, payload);
            if (!response?.data) throw new Error('Invalid response from server');

            const currentMessages = Array.isArray(messages) ? messages : [];
            dispatch(setMessages([...currentMessages, response.data.newMessage]));
            toast.success('Drawing sent! ✍️');
        } catch (error) {
            console.error('Error sending drawing:', error);
            toast.error('Failed to send drawing');
        }
    };

    return (
        <div className='send-input-wrapper'>
            {/* Drawing Canvas Overlay */}
            {showCanvas && (
                <DrawingCanvas
                    onSend={handleDrawingSend}
                    onClose={() => setShowCanvas(false)}
                />
            )}

            {/* File preview bar */}
            {fileAttachment && (
                <div className='file-preview-bar'>
                    <GrAttachment style={{ color: 'var(--accent-light)', flexShrink: 0 }} />
                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fileAttachment.fileName}</span>
                    <span style={{ fontSize: '0.7rem', opacity: 0.5 }}>({(fileAttachment.fileSize / 1024).toFixed(1)}KB)</span>
                    <button onClick={removeFile} className='send-toolbar-btn' style={{ padding: '0.15rem' }}><IoClose size={16} /></button>
                </div>
            )}

            {/* Ghost mode indicator bar */}
            {ghostMode && (
                <div className='ghost-mode-bar'>
                    <span>🕸️</span>
                    <span style={{ fontWeight: 600 }}>Symbiote Mode ON</span>
                    <span style={{ opacity: 0.6 }}>— Messages dissolve in 10s</span>
                </div>
            )}

            {showSchedule && (
                <div style={{ padding: '0.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--accent-light)' }}>🗓️ Schedule:</span>
                    <input 
                        type="datetime-local" 
                        value={scheduledAt} 
                        onChange={(e) => setScheduledAt(e.target.value)} 
                        style={{ background: 'rgba(0,0,0,0.4)', color: 'white', border: 'none', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}
                    />
                    <button type="button" onClick={() => {setShowSchedule(false); setScheduledAt("");}} className='send-toolbar-btn' style={{ padding: '0.15rem' }}><IoClose size={14} /></button>
                </div>
            )}

            <form onSubmit={onSubmitHandler}>
                <div className='send-input-row'>
                    {/* Emoji button */}
                    <div style={{ position: 'relative' }}>
                        <button type="button" onClick={() => setShowEmoji(!showEmoji)} className='send-toolbar-btn' title='Emojis'>
                            <BsEmojiSmile size={18} />
                        </button>
                        {showEmoji && (
                            <div className='emoji-picker'>
                                {EMOJI_LIST.map((emoji, i) => (
                                    <button key={i} type="button" onClick={() => addEmoji(emoji)} className='emoji-btn'>
                                        {emoji}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Drawing / Handwriting button */}
                    <button type="button" onClick={() => setShowCanvas(true)} className='send-toolbar-btn' title='Handwriting Mode ✍️'>
                        <HiOutlinePencilAlt size={18} />
                    </button>

                    {/* Ghost Mode toggle */}
                    <button type="button" onClick={() => setGhostMode(!ghostMode)}
                        className={`send-toolbar-btn ${ghostMode ? 'ghost-btn-active' : ''}`}
                        title='Symbiote Mode — messages dissolve after 10s'>
                        👻
                    </button>

                    {/* File attach button */}
                    <button type="button" onClick={() => fileInputRef.current?.click()} className='send-toolbar-btn' title='Attach file'>
                        <GrAttachment size={16} />
                    </button>
                    <input ref={fileInputRef} type="file" style={{ display: 'none' }} onChange={handleFileSelect}
                        accept=".pdf,.txt,.png,.jpg,.jpeg,.gif,.webp,.doc,.docx" />

                    {/* Schedule Mode toggle */}
                    <button type="button" onClick={() => setShowSchedule(!showSchedule)}
                        className={`send-toolbar-btn ${scheduledAt ? 'ghost-btn-active' : ''}`}
                        title='Schedule Message'>
                        <IoTimeOutline size={18} />
                    </button>

                    {/* Mic button */}
                    {isRecording ? (
                         <button type="button" onClick={stopRecording} className='send-toolbar-btn' title='Stop Recording' style={{ color: '#ef4444' }}>
                            <IoStopCircleOutline size={20} className="animate-pulse" />
                        </button>
                    ) : (
                        <button type="button" onClick={startRecording} className='send-toolbar-btn' title='Record Audio'>
                             <IoMicOutline size={20} />
                        </button>
                    )}

                    {/* Message input + send */}
                    <input
                        value={message}
                        onChange={handleTyping}
                        type="text"
                        placeholder={ghostMode ? '🕸️ Symbiote message...' : (fileAttachment ? 'Add a caption (optional)...' : 'Sling a message... (try /8ball)')}
                        className={`send-input-field ${ghostMode ? 'ghost-input' : ''}`}
                    />
                    <button type="submit" className='send-btn' title='Send'>
                        <IoSend size={18} />
                    </button>
                </div>
            </form>
        </div>
    )
}

export default SendInput