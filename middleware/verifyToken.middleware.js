import JWT from "jsonwebtoken";
import { ErrorResponse } from "../utils/sendingResponse.js";

const verifyToken = (secretKey) => {
    return (req, res, next) => {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return next(new ErrorResponse("Unauthorized - Token missing", 401));
        }

        const token = authHeader.split(" ")[1];
        try {
            const decoded = JWT.verify(token, secretKey);
            req.user = decoded;
            next();
        } catch {
            return next(new ErrorResponse("Invalid or expired token", 401));
        }
    };
};


export { verifyToken };
