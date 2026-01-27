import { useEffect } from 'react';
import { useDispatch } from "react-redux";
import { setOtherUsers } from '../redux/userSlice';
import axiosInstance from '../services/axiosConfig';

const useGetOtherUsers = () => {
    const dispatch = useDispatch();

    useEffect(() => {
        const fetchOtherUsers = async () => {
            try {
                const res = await axiosInstance.get('/api/v1/user');
                // store
                console.log("other users -> ",res);
                dispatch(setOtherUsers(res.data));
            } catch (error) {
                console.log(error);
            }
        }
        fetchOtherUsers();
    }, [dispatch])

}

export default useGetOtherUsers