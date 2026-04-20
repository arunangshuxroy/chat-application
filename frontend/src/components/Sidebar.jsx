import React, { useState } from 'react'
import { BiSearchAlt2 } from "react-icons/bi";
import { IoLogOutOutline } from "react-icons/io5";
import OtherUsers from './OtherUsers';
import toast from "react-hot-toast";
import {useNavigate} from "react-router-dom";
import {useSelector, useDispatch} from "react-redux";
import { setAuthUser, setOtherUsers, setSelectedUser } from '../redux/userSlice';
import { setMessages } from '../redux/messageSlice';
import axiosInstance from '../services/axiosConfig';
 
const Sidebar = () => {
    const [search, setSearch] = useState("");
    const {otherUsers, authUser} = useSelector(store=>store.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const logoutHandler = async () => {
        try {
            const res = await axiosInstance.get('/api/v1/user/logout');
            navigate("/login");
            toast.success(res.data.message);
            dispatch(setAuthUser(null));
            dispatch(setMessages(null));
            dispatch(setOtherUsers(null));
            dispatch(setSelectedUser(null));
        } catch (error) {
            console.log(error);
        }
    }

    const searchSubmitHandler = (e) => {
        e.preventDefault();
        if (!search.trim()) return;
        const conversationUser = otherUsers?.find((user)=> user.fullName.toLowerCase().includes(search.toLowerCase()));
        if(conversationUser){
            dispatch(setOtherUsers([conversationUser]));
        }else{
            toast.error("User not found!");
        }
    }

    return (
        <div className='sidebar'>
            <div className='sidebar-header'>
                <div className='sidebar-title'>
                    <span>🕷️</span> Spider-Comms
                </div>
                <form onSubmit={searchSubmitHandler} className='sidebar-search'>
                    <input
                        value={search}
                        onChange={(e)=>setSearch(e.target.value)}
                        className='sidebar-search-input'
                        type="text"
                        placeholder='Search web-slingers...'
                    />
                    <button type='submit' className='sidebar-search-btn'>
                        <BiSearchAlt2 className='w-5 h-5'/>
                    </button>
                </form>
            </div>
            <div className='sidebar-divider' />
            <div className='sidebar-users'>
                <OtherUsers />
            </div>
            <div className='sidebar-footer'>
                <button onClick={logoutHandler} className='sidebar-logout-btn'>
                    <IoLogOutOutline size={16} />
                    <span>Log out</span>
                    {authUser?.fullName && <span style={{opacity: 0.6, marginLeft: 'auto'}}>@{authUser.username}</span>}
                </button>
            </div>
        </div>
    )
}

export default Sidebar