import mongoose from "mongoose";

const clickSchema = new mongoose.Schema(
    {
        shortCode: {
            type: String,
            required: true,
            index: true
        },
        clickedAt: {
            type: Date,
            default: Date.now
        },
        ip: {
            type: String,
            default: null
        },
        userAgent: {
            type: String,
            default: null
        },
        referrer: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const Click = mongoose.model("Click", clickSchema);

export default Click;
