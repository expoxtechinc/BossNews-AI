const axios = require("axios");


async function askAI(messages) {

    try {

        const response =
        await axios.post(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                model:
                process.env.MODEL ||
                "deepseek/deepseek-chat-v3-0324:free",

                messages,

                temperature:0.7,

                max_tokens:1024
            },
            {
                headers:{
                    Authorization:
                    `Bearer ${process.env.OPENROUTER_API_KEY}`,

                    "Content-Type":
                    "application/json"
                }
            }
        );


        return response.data
        .choices[0]
        .message
        .content;


    } catch(error) {

        console.error(
            "OpenRouter Error:",
            error.response?.data ||
            error.message
        );


        return "⚠️ AI service is temporarily unavailable.";

    }

}


module.exports = {
    askAI
};
