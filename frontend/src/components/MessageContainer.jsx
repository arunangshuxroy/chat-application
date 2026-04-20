import React from 'react'
import SendInput from './SendInput'
import Messages from './Messages';
import { useSelector, useDispatch } from "react-redux";
import { setLieDetectorMode } from '../redux/userSlice';

const SPEED_CONFIG = {
    slow:    { label: 'typing slowly', icon: '🐌', dotSpeed: '2s' },
    normal:  { label: 'typing',        icon: '⌨️', dotSpeed: '1.4s' },
    fast:    { label: 'typing fast',    icon: '⚡', dotSpeed: '0.8s' },
    blazing: { label: 'on fire!',       icon: '🔥', dotSpeed: '0.4s' },
};

const MessageContainer = () => {
    const { selectedUser, authUser, onlineUsers, isTyping, typingSpeed, lieDetectorMode } = useSelector(store => store.user);
    const dispatch = useDispatch();
    const isOnline = onlineUsers?.includes(selectedUser?._id);
    const speedInfo = SPEED_CONFIG[typingSpeed] || SPEED_CONFIG.normal;
   
    return (
        <>
            {selectedUser !== null ? (
                <div className='msg-container'>
                    {/* Chat Header */}
                    <div className='chat-header'>
                        <img src={selectedUser?.profilePhoto} alt={selectedUser?.fullName} className='chat-header-avatar' />
                        <div className='chat-header-info'>
                            <div className='chat-header-name'>{selectedUser?.fullName}</div>
                            {isTyping ? (
                                <div className='chat-header-status typing'>
                                    <span>{speedInfo.icon} {speedInfo.label}</span>
                                    <span className='flex gap-0.5 items-center'>
                                        <span className='typing-dot-header' style={{ animationDuration: speedInfo.dotSpeed }}></span>
                                        <span className='typing-dot-header' style={{ animationDuration: speedInfo.dotSpeed, animationDelay: '0.15s' }}></span>
                                        <span className='typing-dot-header' style={{ animationDuration: speedInfo.dotSpeed, animationDelay: '0.3s' }}></span>
                                    </span>
                                </div>
                            ) : (
                                <div className='chat-header-status'>
                                    {isOnline && <span className='online-indicator-sm' />}
                                    <span>{isOnline ? 'Swinging' : 'In the Shadows'}</span>
                                </div>
                            )}
                        </div>
                        <div className='header-actions'>
                            <button
                                onClick={() => dispatch(setLieDetectorMode(!lieDetectorMode))}
                                className={`header-action-btn ${lieDetectorMode ? 'active' : ''}`}
                                title="Lie Detector Mode"
                            >
                                <span>🔍</span>
                                <span>{lieDetectorMode ? 'ON' : 'Lie Detector'}</span>
                            </button>
                        </div>
                    </div>
                    <Messages />
                    <SendInput />
                </div>
            ) : (
                <div className='welcome-screen'>
                    <div className='welcome-icon'>🕷️</div>
                    <div className='welcome-title'>Hey {authUser?.fullName}!</div>
                    <div className='welcome-subtitle'>Pick a web-slinger from the roster to start a secure web-chat</div>
                </div>
            )}
        </>
    )
}

export default MessageContainer