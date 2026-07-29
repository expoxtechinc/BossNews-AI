const {
    subscribe,
    unsubscribe,
    getSubscriptions
} = require("../services/subscriptions");

async function handleSubscription(sock, msg, text) {

    const from = msg.key.remoteJid;

    const args = text.trim().split(" ");

    const cmd = args[0].toLowerCase();

    const topic = (args[1] || "").toLowerCase();

    const allowed = [
        "news",
        "football",
        "gospel",
        "motivation",
        "study",
        "business",
        "health",
        "cooking",
        "technology",
        "scholarship"
    ];

    if (cmd === "/subscribe") {

        if (!allowed.includes(topic)) {

            await sock.sendMessage(from, {
                text:
`❌ Available topics:

📰 news
⚽ football
🙏 gospel
💪 motivation
📚 study
💼 business
🏥 health
🍲 cooking
💻 technology
🎓 scholarship

Example:
/subscribe news`
            });

            return true;
        }

        subscribe(from, topic);

        await sock.sendMessage(from, {
            text: `✅ You subscribed to *${topic}* updates.`
        });

        return true;
    }

    if (cmd === "/unsubscribe") {

        unsubscribe(from, topic);

        await sock.sendMessage(from, {
            text: `✅ You unsubscribed from *${topic}*.`
        });

        return true;
    }

    if (cmd === "/mysubscriptions") {

        const list = getSubscriptions(from);

        await sock.sendMessage(from, {
            text:
list.length
? "📋 Your subscriptions:\n\n• " + list.join("\n• ")
: "❌ You haven't subscribed to any topics yet."
        });

        return true;
    }

    return false;
}

module.exports = {
    handleSubscription
};
