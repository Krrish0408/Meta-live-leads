const crypto = require("crypto");

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();

const app = express();
const server = http.createServer(app);
const io = new Server(server);
io.use((socket, next) => {

    const apiKey = socket.handshake.auth?.apiKey;
    const expectedKey = process.env.CLIENT_API_KEY;

    if (!expectedKey || apiKey !== expectedKey) {
        return next(new Error("Unauthorized access"));
    }

    next();
});

io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("Client disconnected:", socket.id);
    });
});
app.use(express.json({
    verify: (req, res, buf) => {
        req.rawBody = Buffer.from(buf);
    }
}));

const PORT = process.env.PORT || 3000;
app.get("/", (req, res) => {
    res.send("Server is running successfully!");
});
const leads = [];
app.get("/leads", (req, res) => {

    const apiKey = req.headers["x-api-key"];
    const expectedKey = process.env.CLIENT_API_KEY;

    if (!expectedKey || apiKey !== expectedKey) {
        return res.status(401).json({
            message: "Unauthorized access"
        });
    }

    return res.status(200).json(leads);
});
app.get("/webhook", (req, res) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    const verifyToken = process.env.META_VERIFY_TOKEN;

    if (
        verifyToken &&
        mode === "subscribe" &&
        token === verifyToken &&
        typeof challenge === "string" &&
        challenge.length > 0
    ) {
        console.log("Webhook verified successfully");
        return res.status(200).send(challenge);
    } else{
    return res.status(403).send("Forbidden");
    }
});

function verifySignature(req) {

    const signature = req.headers["x-hub-signature-256"];

    const appSecret = process.env.META_APP_SECRET;

    if (!signature || !appSecret || !req.rawBody) {
        return false;
    }

    const expectedSignature = "sha256=" + crypto
        .createHmac("sha256", appSecret)
        .update(req.rawBody)
        .digest("hex");

    const receivedBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expectedSignature);

    if (receivedBuffer.length !== expectedBuffer.length) {
        return false;
    }

    return crypto.timingSafeEqual(
        receivedBuffer,
        expectedBuffer
    );
}

async function fetchLeadDetails(leadId) {

    const token = process.env.META_PAGE_ACCESS_TOKEN;
    const version = process.env.META_GRAPH_API_VERSION;

    if (!token || !version) {
        throw new Error("Meta API configuration is missing");
    }

    if (!leadId) {
        throw new Error("Lead ID is missing");
    }

    const url = new URL(
        `https://graph.facebook.com/${version}/${encodeURIComponent(leadId)}`
    );

    url.searchParams.set(
        "fields",
        "id,created_time,field_data"
    );

    try {

        const response = await fetch(url, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json"
            },
            signal: AbortSignal.timeout(10000)
        });

        const data = await response.json();

        if (!response.ok || data.error) {
            throw new Error(
                `Meta API Error: ${response.status}, code: ${data.error?.code || "unknown"}`
            );
        }

        if (!data.id || !Array.isArray(data.field_data)) {
            throw new Error("Invalid lead data received");
        }

        console.log("Lead details retrieved successfully:", data.id);

        return data;

    } catch (error) {

        if (error.name === "TimeoutError") {
            throw new Error("Meta Graph API request timed out");
        }

        throw error;
    }
}

app.post("/webhook", async (req, res) => {

    if (!verifySignature(req)) {
        return res.status(403).send("Invalid signature");
    }

    const body = req.body;

    if (body?.object !== "page") {
        return res.status(400).send("Invalid webhook");
    }

    try {
        for (const entry of body.entry || []) {

            for (const change of entry.changes || []) {

                if (change.field !== "leadgen") continue;

                const leadId = change.value?.leadgen_id;

                if (!leadId) continue;

                console.log("New Lead ID:", leadId);

                // Fetch lead details from Meta
                const leadData = await fetchLeadDetails(leadId);

                // Extract form fields
                const fields = {};

                for (const field of leadData.field_data || []) {
                    fields[field.name] = field.values?.[0] || "";
                }

                // Create lead object
                const newLead = {
                    id: leadId,
                    name: fields.full_name || "",
                    email: fields.email || "",
                    phone: fields.phone_number || "",
                    created_time: leadData.created_time
                };

                // Prevent duplicate leads
                const exists = leads.some(
                    lead => String(lead.id) === String(leadId)
                );

                if (exists) continue;

                // Store lead
                leads.push(newLead);

                // Send real-time update
                io.emit("newLead", newLead);

                console.log("Meta lead added:", leadId);
            }
        }

               return res.status(200).send("EVENT_RECEIVED");

    } catch (error) {

        console.error("Webhook error:", error.message);

        return res.status(500).send("Internal Server Error");
    }
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});


