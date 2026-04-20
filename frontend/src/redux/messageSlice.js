import {createSlice} from "@reduxjs/toolkit";

const messageSlice = createSlice({
    name:"message",
    initialState:{
        messages:[],
        unreadCounts: {}, // { senderId: count }
    },
    reducers:{
        setMessages:(state,action)=>{
            state.messages = action.payload;
        },
        updateMessageStatus:(state,action)=>{
            // action.payload = { senderId, status } — mark all messages from senderId as status
            const { senderId, status } = action.payload;
            state.messages = state.messages.map(msg =>
                msg.senderId === senderId && msg.status !== 'seen'
                    ? { ...msg, status }
                    : msg
            );
        },
        setUnreadCounts:(state,action)=>{
            state.unreadCounts = action.payload; // { senderId: count }
        },
        clearUnreadForUser:(state,action)=>{
            const userId = action.payload;
            const updated = { ...state.unreadCounts };
            delete updated[userId];
            state.unreadCounts = updated;
        },
        incrementUnread:(state,action)=>{
            // action.payload = senderId — increment unread count for this sender
            const senderId = action.payload;
            const current = state.unreadCounts[senderId] || 0;
            state.unreadCounts = { ...state.unreadCounts, [senderId]: current + 1 };
        },
        updateMessageInStore:(state,action)=>{
            // action.payload = message object
            const updatedMsg = action.payload;
            const index = state.messages.findIndex(m => m._id === updatedMsg._id);
            if (index !== -1) {
                state.messages[index] = updatedMsg;
            }
        }
    }
});
export const { setMessages, updateMessageStatus, setUnreadCounts, clearUnreadForUser, incrementUnread, updateMessageInStore } = messageSlice.actions;
export default messageSlice.reducer;