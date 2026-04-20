import {createSlice} from "@reduxjs/toolkit";

const userSlice = createSlice({
    name:"user",
    initialState:{
        authUser:null,
        otherUsers:null,
        selectedUser:null,
        onlineUsers:null,
        isTyping: false,
        typingSpeed: 'normal', // 'slow' | 'normal' | 'fast' | 'blazing'
        lieDetectorMode: false,
    },
    reducers:{
        setAuthUser:(state,action)=>{
            state.authUser = action.payload;
        },
        setOtherUsers:(state, action)=>{
            state.otherUsers = action.payload;
        },
        setSelectedUser:(state,action)=>{
            state.selectedUser = action.payload;
            state.isTyping = false;
            state.typingSpeed = 'normal';
        },
        setOnlineUsers:(state,action)=>{
            state.onlineUsers = action.payload;
        },
        setTyping:(state,action)=>{
            state.isTyping = action.payload;
        },
        setTypingSpeed:(state,action)=>{
            state.typingSpeed = action.payload;
        },
        setLieDetectorMode:(state,action)=>{
            state.lieDetectorMode = action.payload;
        }
    }
});
export const {setAuthUser,setOtherUsers,setSelectedUser,setOnlineUsers,setTyping,setTypingSpeed,setLieDetectorMode} = userSlice.actions;
export default userSlice.reducer;