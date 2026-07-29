const fs = require("fs");
const path = require("path");


const memoryFile = path.join(
    __dirname,
    "../database/memory.json"
);



function loadMemory() {

    try {

        if (!fs.existsSync(memoryFile)) {

            fs.writeFileSync(
                memoryFile,
                "{}"
            );

        }


        return JSON.parse(
            fs.readFileSync(memoryFile, "utf8")
        );


    } catch (error) {

        console.log(
            "Memory Load Error:",
            error.message
        );

        return {};

    }

}



function saveMemory(data) {

    fs.writeFileSync(
        memoryFile,
        JSON.stringify(
            data,
            null,
            2
        )
    );

}



function getMessages(user) {

    const memory = loadMemory();

    return memory[user] || [];

}



function addMessage(user, role, content) {

    const memory = loadMemory();


    if (!memory[user]) {

        memory[user] = [];

    }


    memory[user].push({

        role,
        content,
        time: new Date().toISOString()

    });


    // Keep last 30 messages
    if (memory[user].length > 30) {

        memory[user] =
            memory[user].slice(-30);

    }


    saveMemory(memory);

}



module.exports = {

    getMessages,
    addMessage

};
