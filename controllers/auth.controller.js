import ApiUser from "../models/apiusers.model.js"
import asyncHandler from "../utils/asyncHandler.js";
import { generateToken } from "../utils/generateToken.js";
import { sendInfoThroughEmail } from "../utils/mailSending.js";
import { ErrorResponse, SuccessResponse } from "../utils/sendingResponse.js";
import { hash, compare } from "bcryptjs";
import bcrypt from "bcryptjs";
import JWT from "jsonwebtoken"

const signupFunc = asyncHandler(async (req, res, next) => {
    console.log(req.body)

    const { username, email, password, role } = req.body;
    if (!username || !email || !password || !role) throw new ErrorResponse("Required Fields Are Missing", 400);

    const isExists = await ApiUser.findOne({ email });

    if (isExists) throw new ErrorResponse("Email Already Exists", 400)
    const hashedPassword = await hash(password, 10);

    const newUser = await ApiUser.create({
        username,
        email,
        password: hashedPassword,
        role
    })

    throw new SuccessResponse("User created successfully", {
        username: newUser.username,
        email: newUser.email,
        role: newUser.role
    }, 201);

})

const loginFunc = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password) throw new ErrorResponse("Required fields are missing", 400);

    const user = await ApiUser.findOne({ email });

    if (!user) throw new ErrorResponse("Invalid credentials", 400);

    const matchPassword = await compare(password, user.password)

    if (!matchPassword) throw new ErrorResponse("Invalid credentials", 400);

    const token = generateToken(
        { _id: user._id, role: user.role },
        process.env.AUTH_JWT_SECRET,
        "7d"
    );
    res.status(200).json({
        success: true,
        message: "Login Successfully",
        data: token,
    })
})


const sendVerificationLink = asyncHandler(async (req, res) => {
    const userEmail = req.body.email;

    const token = generateToken(
        { userId: req.user._id, type: "email_verification" },
        process.env.EMAIL_VERIFY_SECRET,
        "15m"
    );

    const verifyLink = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

    let result = await sendInfoThroughEmail({
        from: process.env.APP_EMAIL,
        to: userEmail,
        subject: "Verify your email",
        html: `
            <h3>Email Verification</h3>
            <p>Click the button below to verify your email:</p>
            <a href="${verifyLink}">
                ${verifyLink}
            </a>
            <p>This link will expire in 15 minutes.</p>
        `
    });

    if (!result.success) {
        return res.status(500).json({
            success: false,
            message: "Email sending failed",
            error: result.error,
        });
    }

    return res.status(200).json({
        success: true,
        message: "Verification email sent successfully",
    });
});

const verifyLink = asyncHandler(async (req, res) => {
    const userID = req.user.userId;
    console.log(userID)
    const user = await ApiUser.findById(userID);

    if (!user) {
        throw new ErrorResponse("User not found", 404);
    }

    if (user.isVerified) {
        throw new ErrorResponse("User already verified", 400);
    }

    user.isVerified = true;
    await user.save();

    return res.status(200).json(
        new SuccessResponse("Verification Done", {
            _id: user._id,
            email: user.email,
            isVerified: user.isVerified
        })
    );
});

const sendResetLink = asyncHandler(async (req, res) => {
    const userEmail = req.body.email;

    const token = generateToken(
        { email: userEmail, type: "reset_email" },
        process.env.RESET_EMAIL_SECRET,
        "15m"
    );

    const verifyLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    await sendInfoThroughEmail({
        from: process.env.APP_EMAIL,
        to: userEmail,
        subject: "Verify your email",
        html: `
            <h3>Password Reset Email</h3>
            <p>Click the button below to reset your password</p>
            <a href="${verifyLink}"">
                ${verifyLink}
            </a>
            <p>This link will expire in 15 minutes.</p>
        `
    });

    return res.status(200).json({
        success: true,
        message: "Reset email sent successfully",
    });
});


export const resetPassword = asyncHandler(async (req, res) => {

    const password = req.body.password;
    const token = req.headers.authorization.split(" ")[1]

    console.log(password);
    console.log(token);

    const decode = JWT.verify(token, process.env.RESET_EMAIL_SECRET);
    console.log(decode);

    const { email } = decode;

    const user = await ApiUser.findOne({ email })

    console.log(user);

    const hashedPassword = await bcrypt.hash(password, 10);
    console.log(hashedPassword);

    user.password = hashedPassword;
    await user.save();

    res.status(200).json({
        status: true,
        message: "Password reset successfully"
    })

});



export { signupFunc, loginFunc, sendVerificationLink, verifyLink, sendResetLink }