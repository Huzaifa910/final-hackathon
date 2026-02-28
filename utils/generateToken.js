import JWT from "jsonwebtoken";

export const generateToken = (payload, secretKey, expiry) => {
    return JWT.sign(payload, secretKey, {
        expiresIn: expiry
    });
}