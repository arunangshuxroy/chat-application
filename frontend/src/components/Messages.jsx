import React from 'react'
import Message from './Message'
import useGetMessages from '../hooks/useGetMessages';
import { useSelector } from "react-redux";
import useGetRealTimeMessage from '../hooks/useGetRealTimeMessage';

const SPEED_BUBBLE = {
    slow:    { label: 'typing slowly...', dotSpeed: '2s' },
    normal:  { label: 'typing...',        dotSpeed: '1.4s' },
    fast:    { label: 'typing fast...',   dotSpeed: '0.8s' },
    blazing: { label: '🔥 on fire!',     dotSpeed: '0.4s' },
};

const TypingBubble = ({ speed }) => {
    const info = SPEED_BUBBLE[speed] || SPEED_BUBBLE.normal;
    return (
        <div className='typing-bubble'>
            <span className='typing-label'>{info.label}</span>
            <span className='flex gap-0.5 items-center'>
                <span className='typing-dot' style={{ animationDuration: info.dotSpeed }}></span>
                <span className='typing-dot' style={{ animationDuration: info.dotSpeed, animationDelay: '0.15s' }}></span>
                <span className='typing-dot' style={{ animationDuration: info.dotSpeed, animationDelay: '0.3s' }}></span>
            </span>
        </div>
    );
};

const Messages = () => {
    useGetMessages();
    useGetRealTimeMessage();
    const { messages } = useSelector(store => store.message);
    const { isTyping, typingSpeed } = useSelector(store => store.user);
    return (
        <div className='messages-area'>
            {messages && messages.map((message) => (
                <Message key={message._id} message={message} />
            ))}
            {isTyping && <TypingBubble speed={typingSpeed} />}
        </div>
    )
}

export default Messages