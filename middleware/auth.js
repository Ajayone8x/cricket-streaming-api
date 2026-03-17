const API_KEY = "my_secret_cricket_key_123";

const authenticate = (req, res, next) => {
    // Expect the api-key to be in the headers
    const providedKey = req.headers['api-key'];

    if (!providedKey) {
        return res.status(401).json({ error: "Unauthorized. API key is missing." });
    }

    if (providedKey !== API_KEY) {
        return res.status(403).json({ error: "Forbidden. Invalid API key." });
    }

    next(); // Valid key, proceed to the requested route
};

module.exports = authenticate;
