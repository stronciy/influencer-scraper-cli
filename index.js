const { program } = require('commander');
const { googleSearch, extractHandle, generateQueries } = require('./serp');
const { scrapeInstagramProfiles, scrapeTikTokProfiles } = require('./apify');
const db = require('./db');
require('dotenv').config();

program
    .version('1.0.0')
    .requiredOption('-p, --platform <platform>', 'Platform (instagram or tiktok)')
    .requiredOption('-k, --keyword <keyword>', 'Search keyword')
    .option('-l, --language <language>', 'Language code', 'de')
    .option('-q, --quantity <quantity>', 'Target quantity', '100')
    .option('--dry-run', 'Skip Apify/DB')
    .action(async (options) => {
        try {
            await runScraper(options);
        } catch (err) {
            console.error(err);
        }
    });

async function runScraper(options) {
    const { platform, keyword, language, quantity } = options;
    const targetQty = parseInt(quantity);
    const queries = generateQueries(platform, keyword);
    let allHandles = new Set();

    for (const query of queries) {
        if (allHandles.size >= targetQty) break;
        let page = 1;
        while (allHandles.size < targetQty && page <= 5) {
            const results = await googleSearch(query, language, language, 100, page);
            if (!results.organic) break;
            results.organic.forEach(res => {
                const handle = extractHandle(res.link, platform);
                if (handle) allHandles.add(handle);
            });
            page++;
        }
    }

    const handlesToScrape = Array.from(allHandles).slice(0, targetQty);
    if (options.dryRun) {
        console.log('Handles found:', handlesToScrape);
        return;
    }

    const batchSize = 20;
    for (let i = 0; i < handlesToScrape.length; i += batchSize) {
        const batch = handlesToScrape.slice(i, i + batchSize);
        let profileData = platform === 'instagram' ? await scrapeInstagramProfiles(batch) : await scrapeTikTokProfiles(batch);
        // Logic to call db.query to save data...
    }
}

program.parse(process.argv);
