import mongoose from "mongoose";

const messageModel = new mongoose.Schema({
    senderId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    receiverId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    message:{
        type:String,
        default:""
    },
    // File/document attachment (base64, max ~10KB)
    file:{
        data:{ type:String, default:null },       // base64 string
        fileName:{ type:String, default:null },
        fileType:{ type:String, default:null },    // MIME type
        fileSize:{ type:Number, default:null }     // bytes
    },
    // Read receipt
    status:{
        type:String,
        enum:["sent","delivered","seen","scheduled"],
        default:"sent"
    },
    // Ghost mode — message self-destructs after being viewed
    isGhost:{
        type:Boolean,
        default:false
    },
    isEdited:{
        type:Boolean,
        default:false
    },
    isDeleted:{
        type:Boolean,
        default:false
    },
    scheduledAt:{
        type:Date,
        default:null
    }
},{timestamps:true});
export const Message = mongoose.model("Message", messageModel);