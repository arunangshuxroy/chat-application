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
                // API returns [ { _id: senderId, count: N }, ... ]
                const counts = {};
                (res.data || []).forEach(item => {
                    counts[item._id] = item.count;
                });
                dispatch(setUnreadCounts(counts));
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
