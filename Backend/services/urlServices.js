import Url from "../models/Url.js";
import generateShortCode from "../utils/generateShortCode.js";


const createShortUrl = async (originalUrl , userId , expiresAt = null)  => {
    // Generate a code and retry if a collision occurs.
    for (let attempt = 0; attempt < 5; attempt++) {
        const shortCode = generateShortCode();

        const shortUrl = `${process.env.BASE_URL}/${shortCode}`;

        try {
            const url = await Url.create({
                originalUrl,
                shortCode,
                shortUrl,
                userId,
                expiresAt
            });

            return url;
        } catch (error) {
            // MongoDB duplicate-key error
            if (error.code === 11000 && attempt < 4) {
                continue;
            }

            throw error;
        }
    }

    throw new Error("Unable to generate a unique short code");
};

export default createShortUrl;
