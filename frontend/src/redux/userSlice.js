import {createSlice} from "@reduxjs/toolkit";

const userSlice = createSlice({
    name:"user",
    initialState:{
        authUser:null,
        otherUsers:null,
        selectedUser:null,
        onlineUsers:null,
        isTyping: false,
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
            state.isTyping = false; // reset typing when switching users
        },
        setOnlineUsers:(state,action)=>{
            state.onlineUsers = action.payload;
        },
        setTyping:(state,action)=>{
            state.isTyping = action.payload;
        }
    }
});
export const {setAuthUser,setOtherUsers,setSelectedUser,setOnlineUsers,setTyping} = userSlice.actions;
export default userSlice.reducer;