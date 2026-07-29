const { askAI } = require("../ai/groq");
const memory = require("../ai/memory");
const { transcribeAudio } = require("../services/voice");
const { handleBroadcast } = require("../commands/broadcast");


async function handleMessages(sock, message) {

    try {

        const msg = message.messages[0];


        if (!msg || !msg.message) return;

        if (msg.key.fromMe) return;


        const from = msg.key.remoteJid;


        // Ignore WhatsApp Status
        if (from === "status@broadcast") {
            return;
        }


        let text = "";


        // Normal text
        if (msg.message.conversation) {

            text = msg.message.conversation;

        }


        // Reply text
        else if (
            msg.message.extendedTextMessage?.text
        ) {

            text =
            msg.message.extendedTextMessage.text;

        }


        // Image caption
        else if (
            msg.message.imageMessage?.caption
        ) {

            text =
            msg.message.imageMessage.caption;

        }


        // Video caption
        else if (
            msg.message.videoMessage?.caption
        ) {

            text =
            msg.message.videoMessage.caption;

        }


        // Document
        else if (
            msg.message.documentMessage?.fileName
        ) {

            text =
            `Document received: ${
                msg.message.documentMessage.fileName
            }`;

        }


        // Voice note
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
                        "🎙️ Voice processing is unavailable right now."
                    }
                );

                return;
            }
        }



        if (!text || !text.trim()) return;


        console.log(
            `[MESSAGE] ${from}: ${text}`
        );



        // IMPORTANT:
        // Commands must run before AI

        const broadcastHandled =
        await handleBroadcast(
            sock,
            msg,
            text
        );


        if (broadcastHandled) {

            return;

        }



        // Save user message

        memory.addMessage(
            from,
            "user",
            text
        );



        const history =
        memory
        .getMessages(from)
        .map(item => ({
            role: item.role,
            content: item.content
        }));



        // AI reply

        const reply =
        await askAI(history);



        // Save AI response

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



    } catch(error) {


        console.error(
            "Message Error:",
            error
        );


        try {

            await sock.sendMessage(
                message.messages[0].key.remoteJid,
                {
                    text:
                    "⚠️ Something went wrong. Please try again."
                }
            );


        } catch(e) {}

    }

}



module.exports = {
    handleMessages
};
