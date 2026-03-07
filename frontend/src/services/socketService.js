import io from 'socket.io-client';
import store from '../redux/store';
import { setSocketConnected } from '../redux/socketSlice';
import { API_CONFIG } from '../config/config';

let socket = null;

export const initSocket = (userId) => {
    // Don't init without a valid userId
    if (!userId) return null;

    // If already connected with same userId, reuse
    if (socket?.connected) return socket;

    // Disconnect stale socket if any
    if (socket) {
        socket.disconnect();
        socket = null;
    }

    socket = io(API_CONFIG.BASE_URL, {
        query: { userId },
        withCredentials: true,
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 2000
    });

    socket.on('connect', () => {
        console.log('Socket connected:', socket.id);
        store.dispatch(setSocketConnected(true));
    });

    socket.on('disconnect', () => {
        console.log('Socket disconnected');
        store.dispatch(setSocketConnected(false));
    });

    socket.on('connect_error', (err) => {
        console.error('Socket connect error:', err.message);
        store.dispatch(setSocketConnected(false));
    });

    return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
        store.dispatch(setSocketConnected(false));
    }
};