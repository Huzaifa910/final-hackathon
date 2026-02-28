import JWT from "jsonwebtoken";

export const tokenDecoder = (token, secretKey) => {
    const decode = JWT.verify(token, secretKey);
    return decode;

}