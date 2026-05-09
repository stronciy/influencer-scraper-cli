const { ApifyClient } = require('apify-client');
require('dotenv').config();

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

async function scrapeInstagramProfiles(handles) {
    if (!handles || handles.length === 0) return [];
    const input = { "usernames": handles };
    try {
        const run = await client.actor("apify/instagram-profile-scraper").call(input);
        const { items } = await client.dataset(run.defaultDatasetId).listItems();
        return items;
    } catch (error) {
        console.error('Error during Instagram scraping:', error);
        throw error;
    }
}

async function scrapeTikTokProfiles(handles) {
    if (!handles || handles.length === 0) return [];
    const input = { "profiles": handles.map(h => `https://www.tiktok.com/@${h}`) };
    try {
        const run = await client.actor("clockworks/tiktok-profile-scraper").call(input);
        const { items } = await client.dataset(run.defaultDatasetId).listItems();
        return items;
    } catch (error) {
        console.error('Error during TikTok scraping:', error);
        throw error;
    }
}

module.exports = { scrapeInstagramProfiles, scrapeTikTokProfiles };
