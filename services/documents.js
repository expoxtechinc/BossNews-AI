const mammoth = require("mammoth");


async function readDocx(buffer) {

    try {

        const result = await mammoth.extractRawText({
            buffer
        });

        return result.value;

    } catch (error) {

        console.error(
            "DOCX Error:",
            error.message
        );

        return null;

    }

}


module.exports = {
    readDocx
};
