import { useEffect } from 'react'
import { useSelector, useDispatch } from "react-redux";
import { setMessages, clearUnreadForUser } from '../redux/messageSlice';
import axiosInstance from '../services/axiosConfig';

const useGetMessages = () => {
    const { selectedUser } = useSelector(store => store.user);
    const dispatch = useDispatch();
    useEffect(() => {
        // Clear messages immediately when switching users to prevent stale messages showing
        dispatch(setMessages([]));
        
        const fetchMessages = async () => {
            if (!selectedUser?._id) return;
            try {
                const res = await axiosInstance.get(`/api/v1/message/${selectedUser._id}`);
                dispatch(setMessages(res.data || []));

                // Mark all messages from this user as seen
                await axiosInstance.put(`/api/v1/message/seen/${selectedUser._id}`).catch(() => {});
                dispatch(clearUnreadForUser(selectedUser._id));
            } catch (error) {
                console.log(error);
            }
        }
        fetchMessages();
    }, [selectedUser?._id, dispatch]);
}

export default useGetMessages