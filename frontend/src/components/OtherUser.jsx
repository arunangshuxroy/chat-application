import React from 'react'
import { useDispatch, useSelector } from "react-redux";
import { setSelectedUser } from '../redux/userSlice';

const OtherUser = ({ user }) => {
    const dispatch = useDispatch();
    const { selectedUser, onlineUsers } = useSelector(store => store.user);
    const { unreadCounts } = useSelector(store => store.message);
    const isOnline = onlineUsers?.includes(user._id);
    const unread = unreadCounts?.[user._id] || 0;
    const isActive = selectedUser?._id === user?._id;

    const selectedUserHandler = () => {
        dispatch(setSelectedUser(user));
    }

    return (
        <div
            onClick={selectedUserHandler}
            className={`user-item ${isActive ? 'active' : ''}`}
        >
            <div className='user-avatar-wrapper'>
                <img src={user?.profilePhoto} alt={user?.fullName} className='user-avatar' />
                {isOnline && <div className='user-online-dot' />}
            </div>
            <div className='user-info'>
                <div className='user-name'>{user?.fullName}</div>
                <div className={`user-status ${isOnline ? 'online' : ''}`}>
                    {isOnline ? 'Swinging' : 'In the Shadows'}
                </div>
            </div>
            {unread > 0 && (
                <div className='unread-badge'>
                    {unread > 99 ? '99+' : unread}
                </div>
            )}
        </div>
    )
}

export default OtherUser