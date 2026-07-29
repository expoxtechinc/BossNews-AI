require("dotenv").config();

const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const MODELS = [
    "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant"
];

async function askAI(messages) {

    for (const model of MODELS) {

        try {

            const completion =
                await groq.chat.completions.create({

                    model,

                    messages,

                    temperature: 0.7,

                    max_tokens: 1024

                });

            console.log(`✅ Using model: ${model}`);

            return completion.choices[0].message.content;

        } catch (error) {

            console.log(`❌ ${model}:`, error.message);

            // Try the next model
            continue;
        }
    }

    return `⚠️ BossNews AI is temporarily busy.

You can still enjoy:
📰 Live News
⚽ Football Updates
📖 Daily Bible Verse
📢 Auto Broadcast

Please try your AI request again later.

🤖 BossNews AI`;
}

module.exports = {
    askAI
};
