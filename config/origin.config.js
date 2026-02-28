const allowedOrigins = [
    "https://smit-final-hackathon-frontend-beige.vercel.app",
    "http://localhost:5173"
]

export const originFilter = function (origin, callback) {
    console.log("Incoming Origin:", origin);
    if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
    } else {
        console.log("❌ Blocked Origin:", origin);
        return callback(new Error("Not allowed by CORS"));
    }
}

