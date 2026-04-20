import React from 'react'
import OtherUser from './OtherUser';
import useGetOtherUsers from '../hooks/useGetOtherUsers';
import useGetUnreadCounts from '../hooks/useGetUnreadCounts';
import {useSelector} from "react-redux";

const OtherUsers = () => {
    useGetOtherUsers();
    useGetUnreadCounts();
    const {otherUsers} = useSelector(store=>store.user);

    if (!otherUsers || otherUsers.length === 0) {
        return (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                No agents found on roster
            </div>
        );
    }
     
    return (
        <>
            {otherUsers.map((user) => (
                <OtherUser key={user._id} user={user}/>
            ))}
        </>
    )
}

export default OtherUsers