const fs = require("fs");
const path = require("path");
const cron = require("node-cron");

const { askAI } = require("../ai/groq");
const { getLatestNews } = require("./news");

const CHATS_FILE = path.join(
    __dirname,
    "../database/chats.json"
);

const SETTINGS_FILE = path.join(
    __dirname,
    "../database/broadcast.json"
);

const TOPICS_FILE = path.join(
    __dirname,
    "../database/topics.json"
);


function readJSON(file, fallback) {
    try {
        return JSON.parse(
            fs.readFileSync(file, "utf8")
        );
    } catch {
        return fallback;
    }
}


function writeJSON(file, data) {
    fs.writeFileSync(
        file,
        JSON.stringify(data, null, 2)
    );
}


function getRandomTopic() {

    const topics = readJSON(
        TOPICS_FILE,
        [
            "news",
            "motivation",
            "gospel",
            "bible"
        ]
    );

    const settings = readJSON(
        SETTINGS_FILE,
        {
            enabled: true,
            lastTopic: ""
        }
    );


    let available = topics.filter(
        topic => topic !== settings.lastTopic
    );


    if (available.length === 0) {
        available = topics;
    }


    const topic =
        available[
            Math.floor(
                Math.random() * available.length
            )
        ];


    settings.lastTopic = topic;

    writeJSON(
        SETTINGS_FILE,
        settings
    );


    return topic;
}



async function createBroadcast(topic) {


    // REAL NEWS
    if (topic === "news") {

        const news =
            await getLatestNews();


        if (news) {

            return `
📰 *BossNews Live News*

${news.title}

🌐 Source:
${news.source}

🔗 ${news.link}

🤖 BossNews AI
`;
        }


        return `
📰 BossNews News Update

No fresh news is available right now.

🤖 BossNews AI
`;
    }



    // AI CONTENT FOR OTHER TOPICS
    const response =
        await askAI([
            {
                role: "system",
                content:
`You are BossNews AI.

Create a fresh WhatsApp broadcast.

Topic:
${topic}

Rules:
- Do not repeat old messages.
- Use emojis.
- Keep it useful.
- Maximum 250 words.
- End with:
🤖 BossNews AI`
            }
        ]);


    return response;
}



async function sendBroadcast(sock) {

    const settings =
        readJSON(
            SETTINGS_FILE,
            {
                enabled: true,
                totalBroadcasts: 0
            }
        );


    if (!settings.enabled) {

        console.log(
            "Broadcast disabled"
        );

        return;
    }


    const topic =
        getRandomTopic();


    console.log(
        "Broadcast Topic:",
        topic
    );


    const message =
        await createBroadcast(topic);


    const chats =
        readJSON(
            CHATS_FILE,
            []
        );


    let sent = 0;


    for (const chat of chats) {

        try {

            await sock.sendMessage(
                chat.id,
                {
                    text: message
                }
            );


            sent++;


            await new Promise(
                resolve =>
                    setTimeout(
                        resolve,
                        1500
                    )
            );


        } catch(error) {

            console.log(
                "Broadcast failed:",
                chat.id
            );

        }
    }


    settings.totalBroadcasts =
        (settings.totalBroadcasts || 0) + 1;


    settings.lastBroadcast =
        new Date().toISOString();


    writeJSON(
        SETTINGS_FILE,
        settings
    );


    console.log(
        `Broadcast sent: ${sent}`
    );
}




function startBroadcast(sock) {

    console.log(
        "✅ Broadcast scheduler started (every 30 minutes)"
    );


    cron.schedule(
        "*/30 * * * *",
        async () => {

            console.log(
                "Running scheduled broadcast..."
            );

            await sendBroadcast(sock);

        }
    );
}



module.exports = {
    startBroadcast,
    sendBroadcast
};
