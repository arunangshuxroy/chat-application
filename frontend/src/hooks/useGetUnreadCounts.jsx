import { useEffect } from 'react';
import { useSelector, useDispatch } from "react-redux";
import { setUnreadCounts } from '../redux/messageSlice';
import axiosInstance from '../services/axiosConfig';

const useGetUnreadCounts = () => {
    const { authUser } = useSelector(store => store.user);
    const dispatch = useDispatch();

    useEffect(() => {
        const fetchUnread = async () => {
            if (!authUser?._id) return;
            try {
                const res = await axiosInstance.get('/api/v1/message/unread');
                // API returns { senderId: count, ... } as a flat object
                if (res.data && typeof res.data === 'object' && !Array.isArray(res.data)) {
                    dispatch(setUnreadCounts(res.data));
                } else {
                    dispatch(setUnreadCounts({}));
                }
            } catch (error) {
                console.log('Error fetching unread counts:', error);
            }
        };
        fetchUnread();

        // Refresh every 30 seconds
        const interval = setInterval(fetchUnread, 30000);
        return () => clearInterval(interval);
    }, [authUser?._id, dispatch]);
};

export default useGetUnreadCounts;
