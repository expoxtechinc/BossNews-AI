const Tesseract = require("tesseract.js");


async function readImage(buffer) {

    try {

        const result =
        await Tesseract.recognize(
            buffer,
            "eng"
        );


        return result.data.text;

    } catch(error) {

        console.error(
            "Vision Error:",
            error.message
        );

        return null;

    }

}


module.exports = {
    readImage
};
