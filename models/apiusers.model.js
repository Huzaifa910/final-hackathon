import mongoose from 'mongoose';

const ApiUserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        default: "user",
        enum: ["admin", "doctor", "receptionist", "patient"]
    },
    subscriptionPlan: {
        type: String,
        enum: ["free", "basic", "premium"],
        default: "free"
    }
}, { timestamps: true });

const ApiUser = mongoose.model('ApiUser', ApiUserSchema);

export default ApiUser;
