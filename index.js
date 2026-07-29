require("dotenv").config();

const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason
} = require("@whiskeysockets/baileys");

const pino = require("pino");

const { handleMessages } = require("./handlers/messages");
const { startBroadcast } = require("./services/broadcast");

const BOT_NAME = process.env.BOT_NAME || "BossNews AI";

async function startBot() {

    console.log("");
    console.log("╔══════════════════════════╗");
    console.log("   🤖 BossNews AI");
    console.log("   🚀 Starting System...");
    console.log("╚══════════════════════════╝");
    console.log("");

    const { state, saveCreds } =
        await useMultiFileAuthState("./auth_info");

    const version = [2, 3000, 1043857760];

    console.log("WhatsApp Version:", version);

    const sock = makeWASocket({
        version,
        auth: state,
        logger: pino({
            level: "silent"
        }),
        browser: [
            BOT_NAME,
            "Chrome",
            "1.0.0"
        ],
        printQRInTerminal: false
    });

    sock.ev.on("creds.update", saveCreds);

    let broadcastStarted = false;

    sock.ev.on("connection.update", async (update) => {

        const {
            connection,
            lastDisconnect
        } = update;

        if (connection === "connecting") {
            console.log("🔄 Connecting to WhatsApp...");
        }

        if (connection === "open") {

            console.log("");
            console.log("✅ BossNews AI ONLINE");
            console.log("");

            console.log("Features:");
            console.log("✔ AI Assistant");
            console.log("✔ Memory System");
            console.log("✔ Commands");
            console.log("✔ Auto Reply");
            console.log("✔ Database");
            console.log("✔ Call Protection");
            console.log("✔ Media Support");
            console.log("✔ Auto Broadcast");
            console.log("");

            if (!broadcastStarted) {
                startBroadcast(sock);
                broadcastStarted = true;
            }
        }

        if (connection === "close") {

            const shouldReconnect =
                lastDisconnect?.error?.output?.statusCode !==
                DisconnectReason.loggedOut;

            console.log("❌ Connection Closed");

            if (shouldReconnect) {
                console.log("🔄 Restarting in 5 seconds...");
                setTimeout(startBot, 5000);
            } else {
                console.log("❌ Logged Out.");
            }
        }

    });

    sock.ev.on("messages.upsert", async (m) => {

        try {

            await handleMessages(sock, m);

        } catch (err) {

            console.log("Message Error:", err.message);

        }

    });

    sock.ev.on("call", async (calls) => {

        try {

            for (const call of calls) {

                if (call.status === "offer") {

                    await sock.rejectCall(
                        call.id,
                        call.from
                    );

                    await sock.sendMessage(
                        call.from,
                        {
                            text:
`📞 *BossNews AI*

Voice and video calls are not supported.

Please send your question as:
• 💬 Text
• 🎙️ Voice note
• 🖼️ Image
• 📄 Document

I'm available 24/7 to help you.`
                        }
                    );

                }

            }

        } catch (e) {

            console.log("Call Handler:", e.message);

        }

    });

}

startBot();

process.on("uncaughtException", console.error);

process.on("unhandledRejection", console.error);
