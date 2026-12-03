import mongoose from "mongoose";

const PasswordResetSchema = new mongoose.Schema({
    email:{
        type:String,
        unique:true,
        required:true,
        lowercase:true,
        trim:true
    },
    otpHash:{
        type:String,
        required: true
    },
    expiresAt:{
        type:Date,
        required: true
    },
    attempts:{
        type:Number,
        default: 0
    },
    verifiedAt:{
        type:Date
    },
    resetTokenHash:{
        type:String
    },
    resetTokenExpiresAt:{
        type:Date
    }

})

PasswordResetSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

const PasswordReset = mongoose.model("PasswordReset",PasswordResetSchema)

export default PasswordReset