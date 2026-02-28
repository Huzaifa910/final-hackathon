import asyncHandler from "../utils/asyncHandler.js";
import ApiUser from "../models/apiusers.model.js";
import { ErrorResponse, SuccessResponse } from "../utils/sendingResponse.js";

export const getUserDetail = asyncHandler(async (req, res) => {
    const userID = req.user._id;
    console.log(userID)
    const user = await ApiUser.findById(userID).select("-password");
    console.log(user)

    if (!user) throw new ErrorResponse("User not found", 400);
    throw new SuccessResponse("User Detail", user, 200)
})