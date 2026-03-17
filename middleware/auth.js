const API_KEY = "my_secret_cricket_key_123";

const authenticate = (req, res, next) => {
    // Check the api-key in the headers or as a query parameter (?key=...)
    const providedKey = req.headers['api-key'] || req.query.key;

    if (!providedKey) {
        return res.status(401).json({ error: "Unauthorized. API key is missing. Add ?key=my_secret_cricket_key_123 to your URL." });
    }

    if (providedKey !== API_KEY) {
        return res.status(403).json({ error: "Forbidden. Invalid API key." });
    }

    next(); // Valid key, proceed to the requested route
};

module.exports = authenticate;
