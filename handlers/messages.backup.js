const { askAI } = require("../ai/groq");
const memory = require("../ai/memory");
const { transcribeAudio } = require("../services/voice");


async function handleMessages(sock, message) {

    try {

        const msg = message.messages[0];

        if (!msg.message) return;

        if (msg.key.fromMe) return;


        const from = msg.key.remoteJid;


        let text = "";


        // Normal text
        if (msg.message.conversation) {

            text = msg.message.conversation;

        }


        // Reply text
        else if (msg.message.extendedTextMessage?.text) {

            text =
            msg.message.extendedTextMessage.text;

        }


        // Image caption
        else if (msg.message.imageMessage?.caption) {

            text =
            msg.message.imageMessage.caption;

        }


        // Video caption
        else if (msg.message.videoMessage?.caption) {

            text =
            msg.message.videoMessage.caption;

        }


        // Voice note detection
        else if (msg.message.audioMessage) {

            console.log(
                "🎙️ Voice message received"
            );


            const result =
            await transcribeAudio(
                msg.message.audioMessage
            );


            if (result) {

                text = result;

            } else {

                await sock.sendMessage(
                    from,
                    {
                        text:
                        "🎙️ I received your voice note. Voice processing is being upgraded."
                    }
                );

                return;

            }

        }


        if (!text.trim()) return;


        console.log(
            `[MESSAGE] ${from}: ${text}`
        );



        // Load memory
        memory.addMessage(
            from,
            "user",
            text
        );


        const history =
        memory.getMessages(from)
        .map(item => ({
            role: item.role,
            content: item.content
        }));



        const reply =
        await askAI(history);



        memory.addMessage(
            from,
            "assistant",
            reply
        );



        await sock.sendMessage(
            from,
            {
                text: reply
            }
        );


    } catch (error) {

        console.error(
            "Message Error:",
            error.message
        );


        try {

            const from =
            message.messages[0]
            .key
            .remoteJid;


            await sock.sendMessage(
                from,
                {
                    text:
                    "⚠️ Something went wrong. Please try again."
                }
            );


        } catch {}

    }

}


module.exports = {
    handleMessages
};
