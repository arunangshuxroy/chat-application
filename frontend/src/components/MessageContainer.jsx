import React from 'react'
import SendInput from './SendInput'
import Messages from './Messages';
import { useSelector } from "react-redux";

const MessageContainer = () => {
    const { selectedUser, authUser, onlineUsers, isTyping } = useSelector(store => store.user);

    const isOnline = onlineUsers?.includes(selectedUser?._id);
   
    return (
        <>
            {
                selectedUser !== null ? (
                    <div className='md:min-w-[550px] flex flex-col'>
                        <div className='flex gap-2 items-center bg-zinc-800 text-white px-4 py-2 mb-2'>
                            <div className={`avatar ${isOnline ? 'online' : ''}`}>
                                <div className='w-12 rounded-full'>
                                    <img src={selectedUser?.profilePhoto} alt="user-profile" />
                                </div>
                            </div>
                            <div className='flex flex-col flex-1'>
                                <div className='flex justify-between gap-2'>
                                    <p>{selectedUser?.fullName}</p>
                                </div>
                                {isTyping && (
                                    <div className='flex items-center gap-1 mt-0.5'>
                                        <span className='text-xs text-green-400 italic'>typing</span>
                                        <span className='flex gap-0.5 items-center'>
                                            <span className='w-1 h-1 bg-green-400 rounded-full animate-bounce' style={{ animationDelay: '0ms' }}></span>
                                            <span className='w-1 h-1 bg-green-400 rounded-full animate-bounce' style={{ animationDelay: '150ms' }}></span>
                                            <span className='w-1 h-1 bg-green-400 rounded-full animate-bounce' style={{ animationDelay: '300ms' }}></span>
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                        <Messages />
                        <SendInput />
                    </div>
                ) : (
                    <div className='md:min-w-[550px] flex flex-col justify-center items-center'>
                        <h1 className='text-4xl text-white font-bold'>Hi,{authUser?.fullName} </h1>
                        <h1 className='text-2xl text-white'>Let's start conversation</h1>

                    </div>
                )
            }
        </>

    )
}

export default MessageContainer