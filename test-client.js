require("dotenv").config();

const { io } = require("socket.io-client");

const apiKey = process.env.CLIENT_API_KEY;

if (!apiKey) {
    console.error("CLIENT_API_KEY is missing");
    process.exit(1);
}

const socket = io("http://localhost:3000", {
    auth: {
        apiKey: apiKey
    }
});

socket.on("connect", () => {
    console.log("Connected to server:", socket.id);
});

socket.on("newLead", (data) => {
    console.log("New Meta lead received:", data);
});

socket.on("disconnect", (reason) => {
    console.log("Disconnected from server:", reason);
});

socket.on("connect_error", (error) => {
    console.error("Connection error:", error.message);
});