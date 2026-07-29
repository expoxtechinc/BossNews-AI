const fs = require("fs");
const path = require("path");
const { sendBroadcast } = require("../services/broadcast");

const SETTINGS = path.join(
    __dirname,
    "../database/broadcast.json"
);

function loadSettings() {
    try {
        return JSON.parse(
            fs.readFileSync(SETTINGS, "utf8")
        );
    } catch {
        return {
            enabled: true,
            interval: 30,
            totalBroadcasts: 0,
            lastBroadcast: "Never"
        };
    }
}

function saveSettings(data) {
    fs.writeFileSync(
        SETTINGS,
        JSON.stringify(data, null, 2)
    );
}


async function handleBroadcast(sock, msg, text) {

    const owner =
        process.env.OWNER_NUMBER || "";

    const sender =
        (msg.key.participant || msg.key.remoteJid)
        .split("@")[0];


    // Allow owner number OR messages sent from your own account
    if (
        sender !== owner &&
        !msg.key.fromMe
    ) {
        return false;
    }


    const from =
        msg.key.remoteJid;


    const cmd =
        text.trim().toLowerCase();



    if (cmd === "/broadcastnow") {

        await sock.sendMessage(from, {
            text: "📢 Starting live broadcast..."
        });

        await sendBroadcast(sock);

        await sock.sendMessage(from, {
            text: "✅ Broadcast completed."
        });

        return true;
    }



    if (cmd === "/autoon") {

        const settings =
            loadSettings();

        settings.enabled = true;

        saveSettings(settings);


        await sock.sendMessage(from, {
            text: "✅ Auto broadcast enabled."
        });

        return true;
    }



    if (cmd === "/autooff") {

        const settings =
            loadSettings();

        settings.enabled = false;

        saveSettings(settings);


        await sock.sendMessage(from, {
            text: "⛔ Auto broadcast disabled."
        });

        return true;
    }



    if (cmd === "/broadcaststats") {

        const settings =
            loadSettings();


        await sock.sendMessage(from, {
            text:
`📊 Broadcast Statistics

Status: ${
settings.enabled ? "ON" : "OFF"
}

Interval:
${settings.interval} minutes

Total Sent:
${settings.totalBroadcasts}

Last Broadcast:
${settings.lastBroadcast}`
        });


        return true;
    }



    return false;
}



module.exports = {
    handleBroadcast
};
