import React from 'react'
import OtherUser from './OtherUser';
import useGetOtherUsers from '../hooks/useGetOtherUsers';
import useGetUnreadCounts from '../hooks/useGetUnreadCounts';
import {useSelector} from "react-redux";


const OtherUsers = () => {
    useGetOtherUsers();
    useGetUnreadCounts();
    const {otherUsers} = useSelector(store=>store.user);
    if (!otherUsers) return;
     
    return (
        <div className='overflow-auto flex-1'>
            {
                otherUsers?.map((user)=>{
                    return (
                        <OtherUser key={user._id} user={user}/>
                    )
                })
            }
            
        </div>
    )
}

export default OtherUsers