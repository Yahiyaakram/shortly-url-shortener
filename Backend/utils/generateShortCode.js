import { randomInt } from "crypto";

const CHARACTERS =
    "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

const generateShortCode = (length = 8) => {
    let shortCode = "";

    for (let i = 0; i < length; i++) {
        shortCode += CHARACTERS[randomInt(CHARACTERS.length)];
    }

    return shortCode;
};

export default generateShortCode;
