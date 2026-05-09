const axios = require('axios');
require('dotenv').config();

const SERPER_API_KEY = process.env.SERPER_API_KEY;

async function googleSearch(query, gl = 'de', hl = 'de', num = 100, page = 1) {
    const data = JSON.stringify({ "q": query, "gl": gl, "hl": hl, "num": num, "page": page });
    const config = {
        method: 'post',
        url: 'https://google.serper.dev/search',
        headers: { 'X-API-KEY': SERPER_API_KEY, 'Content-Type': 'application/json' },
        data: data
    };

    try {
        const response = await axios(config);
        return response.data;
    } catch (error) {
        console.error('Error during Google Search:', error.response ? error.response.data : error.message);
        throw error;
    }
}

function extractHandle(url, platform) {
    try {
        const urlObj = new URL(url);
        const pathParts = urlObj.pathname.split('/').filter(p => p.length > 0);
        if (platform === 'instagram') {
            if (pathParts.length > 0) {
                const handle = pathParts[0];
                const restricted = ['p', 'reels', 'reel', 'stories', 'explore', 'direct', 'tags'];
                if (!restricted.includes(handle)) return handle;
            }
        } else if (platform === 'tiktok') {
            if (pathParts.length > 0 && pathParts[0].startsWith('@')) {
                return pathParts[0].substring(1);
            }
        }
    } catch (e) { }
    return null;
}

function generateQueries(platform, keyword) {
    const queries = [];
    if (platform === 'instagram') {
        queries.push(`instagram \${keyword}`);
    } else if (platform === 'tiktok') {
        queries.push(`tiktok \${keyword}`);
    }
    return queries;
}

module.exports = { googleSearch, extractHandle, generateQueries };