const express = require('express');
const cors = require('cors');

// Import our API routes and middleware
const apiRoutes = require('./routes/api');
const authMiddleware = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS implementation
app.use(cors());

// Parse JSON payload (middleware)
app.use(express.json());

// API Key Authentication Middleware applied to all /api routes
// (Remove or comment this out to disable authentication)
app.use('/api', authMiddleware);

// Mount the API routes
app.use('/api', apiRoutes);

// Root path handler
app.get('/', (req, res) => {
    res.json({
        message: "Welcome to the Cricket Streaming API!",
        endpoints: [
            "GET /api/categories",
            "GET /api/categories/:title",
            "GET /api/channels",
            "GET /api/channels?page=1&limit=10",
            "GET /api/search?q=term"
        ],
        note: "API Key is required in headers. Set 'api-key' to 'my_secret_cricket_key_123'"
    });
});

// Global 404 Error handler for undefined routes
app.use((req, res) => {
    res.status(404).json({ error: "Endpoint not found." });
});

// Vercel serverless mode: export the app
// Local dev mode: start the server
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`✅ Server is running on http://localhost:${PORT}`);
        console.log(`📌 Remember to include the header 'api-key: my_secret_cricket_key_123'`);
    });
}

module.exports = app;
