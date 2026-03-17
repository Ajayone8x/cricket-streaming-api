const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

// Path to our JSON database
const dataPath = path.join(__dirname, '../data/data.json');

// Helper function to read data from JSON (with validation)
const readData = () => {
    try {
        const rawData = fs.readFileSync(dataPath, 'utf-8');
        return JSON.parse(rawData);
    } catch (error) {
        console.error("Error reading or parsing data.json", error);
        return { categories: [] }; // Fallback data if file is missing/invalid
    }
};

// GET /api/categories -> return all categories
router.get('/categories', (req, res) => {
    const data = readData();
    res.json(data.categories);
});

// GET /api/categories/:title -> return channels by category
router.get('/categories/:title', (req, res) => {
    const data = readData();
    const categoryTitle = req.params.title.toLowerCase();
    
    // Find the category case-insensitively
    const category = data.categories.find(cat => cat.title.toLowerCase() === categoryTitle);
    
    if (!category) {
        return res.status(404).json({ error: "Category not found" });
    }

    let channels = category.channels;
    
    // Pagination (e.g. ?page=1&limit=10)
    let page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 0; // 0 means return all
    
    if (limit > 0) {
        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;
        channels = channels.slice(startIndex, endIndex);
    }

    res.json({
        category: category.title,
        channels: channels,
        page: limit > 0 ? page : 1,
        limit: limit > 0 ? limit : 'all',
        total: category.channels.length
    });
});

// GET /api/channels -> return all channels
router.get('/channels', (req, res) => {
    const data = readData();
    let allChannels = [];
    
    // Extract all channels from all categories
    data.categories.forEach(category => {
        // We can attach the category name to each channel so client knows where it came from
        const channelsWithCat = category.channels.map(ch => ({
            ...ch,
            category: category.title
        }));
        allChannels = allChannels.concat(channelsWithCat);
    });

    // Pagination
    let page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 0;
    
    let resultChannels = allChannels;

    if (limit > 0) {
        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;
        resultChannels = resultChannels.slice(startIndex, endIndex);
    }

    res.json({
        channels: resultChannels,
        page: limit > 0 ? page : 1,
        limit: limit > 0 ? limit : 'all',
        total: allChannels.length
    });
});

// GET /api/search?q= -> search channels by name
router.get('/search', (req, res) => {
    const data = readData();
    const query = req.query.q;
    
    if (!query) {
        return res.status(400).json({ error: "Search query 'q' is required." });
    }

    const lowerQuery = query.toLowerCase();
    
    let matchedChannels = [];

    // Search through all categories
    data.categories.forEach(category => {
        category.channels.forEach(channel => {
            if (channel.name.toLowerCase().includes(lowerQuery)) {
                matchedChannels.push({
                    ...channel,
                    category: category.title
                });
            }
        });
    });

    res.json({ search: query, results: matchedChannels });
});

module.exports = router;
