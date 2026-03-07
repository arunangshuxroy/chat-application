import React, { useEffect, useRef } from 'react'
import { useSelector } from "react-redux";
import { IoCheckmark, IoCheckmarkDone } from "react-icons/io5";
import { HiOutlineDocumentDownload } from "react-icons/hi";

const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const now = new Date();
    const diff = now - d;
    // If less than 1 minute ago
    if (diff < 60000) return 'just now';
    // If less than 1 hour ago
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    // If today, show time
    if (d.toDateString() === now.toDateString()) {
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    // If yesterday
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) {
        return `Yesterday ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    // Otherwise show date + time
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' +
           d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const StatusTicks = ({ status, isMine }) => {
    if (!isMine) return null;
    switch (status) {
        case 'seen':
            return <IoCheckmarkDone className="text-blue-400 inline ml-1" size={14} />;
        case 'delivered':
            return <IoCheckmarkDone className="text-gray-400 inline ml-1" size={14} />;
        default: // 'sent' or undefined
            return <IoCheckmark className="text-gray-400 inline ml-1" size={12} />;
    }
};

const FileAttachment = ({ file }) => {
    if (!file?.data) return null;
    const isImage = file.fileType?.startsWith('image/');
    const dataUrl = `data:${file.fileType};base64,${file.data}`;

    if (isImage) {
        return (
            <a href={dataUrl} download={file.fileName} className='block mb-1'>
                <img src={dataUrl} alt={file.fileName} className='max-w-[200px] max-h-[200px] rounded-lg cursor-pointer hover:opacity-80' />
            </a>
        );
    }
    return (
        <a href={dataUrl} download={file.fileName}
            className='flex items-center gap-2 bg-black/20 rounded-lg px-3 py-2 mb-1 hover:bg-black/30 transition-colors'>
            <HiOutlineDocumentDownload size={22} />
            <div className='flex flex-col'>
                <span className='text-sm font-medium truncate max-w-[150px]'>{file.fileName}</span>
                <span className='text-xs opacity-60'>{(file.fileSize / 1024).toFixed(1)} KB</span>
            </div>
        </a>
    );
};

const Message = ({ message }) => {
    const scroll = useRef();
    const { authUser, selectedUser } = useSelector(store => store.user);
    const isMine = message?.senderId === authUser?._id;

    useEffect(() => {
        scroll.current?.scrollIntoView({ behavior: "smooth" });
    }, [message]);

    return (
        <div ref={scroll} className={`chat ${isMine ? 'chat-end' : 'chat-start'}`}>
            <div className="chat-image avatar">
                <div className="w-10 rounded-full">
                    <img alt="user avatar" src={isMine ? authUser?.profilePhoto : selectedUser?.profilePhoto} />
                </div>
            </div>
            <div className="chat-header">
                <time className="text-xs opacity-50 text-white">{formatTime(message?.createdAt)}</time>
            </div>
            <div className={`chat-bubble ${!isMine ? 'bg-gray-200 text-black' : ''}`}>
                <FileAttachment file={message?.file} />
                {message?.message && <span>{message.message}</span>}
                <StatusTicks status={message?.status} isMine={isMine} />
            </div>
        </div>
    )
}

export default Message