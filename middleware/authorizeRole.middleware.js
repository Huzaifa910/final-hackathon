import ApiUser from "../models/apiusers.model.js";
import { ErrorResponse } from "../utils/sendingResponse.js";

const authorizeRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const userId = req.user?._id;

      if (!userId) {
        return next(new ErrorResponse("Unauthorized - User id missing in token", 401));
      }

      const user = await ApiUser.findById(userId).select("role");

      if (!user) {
        return next(new ErrorResponse("Unauthorized - User not found", 401));
      }

      if (!allowedRoles.includes(user.role)) {
        return next(new ErrorResponse("Forbidden - Access denied", 403));
      }

      req.user.role = user.role;

      next();
    } catch (error) {
      next(error);
    }
  };
};

export { authorizeRole };