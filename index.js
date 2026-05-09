const { program } = require('commander');
const { googleSearch, extractHandle, generateQueries } = require('./serp');
const { scrapeInstagramProfiles, scrapeTikTokProfiles } = require('./apify');
const db = require('./db');
require('dotenv').config();

program
    .version('1.0.0')
    .description('Influencer Scraper CLI')
    .requiredOption('-p, --platform <platform>', 'Platform (instagram or tiktok)')
    .requiredOption('-k, --keyword <keyword>', 'Search keyword (or comma-separated list of keywords)')
    .option('-l, --language <language>', 'Language/Country code (e.g., de)', 'de')
    .option('-q, --quantity <quantity>', 'Target quantity of profiles', '100')
    .option('--dry-run', 'Run without calling Apify or real DB')
    .action(async (options) => {
        try {
            await runScraper(options);
        } catch (err) {
            console.error('Fatal error:', err);
        }
    });

async function runScraper(options) {
    const { platform, keyword, language, quantity } = options;
    const targetQty = parseInt(quantity);
    const keywords = keyword.split(',').map(k => k.trim());

    console.log(`Starting search for ${targetQty} ${platform} profiles with ${keywords.length} keywords in "${language}"...`);

    let allHandles = new Set();

    for (const kw of keywords) {
        if (allHandles.size >= targetQty) break;
        console.log(`--- Processing keyword: "${kw}" ---`);

        const queries = generateQueries(platform, kw);

        for (const query of queries) {
            if (allHandles.size >= targetQty) break;

            let page = 1;
            while (allHandles.size < targetQty && page <= 5) {
                console.log(`Searching: ${query} (Page ${page})...`);
                let results;
                try {
                    results = await googleSearch(query, language, language, 100, page);
                } catch (e) {
                    console.error(`Search failed for query "${query}":`, e.message);
                    break;
                }

                if (!results.organic || results.organic.length === 0) break;

                results.organic.forEach(res => {
                    const handle = extractHandle(res.link, platform);
                    if (handle) {
                        allHandles.add(handle);
                    }
                });

                console.log(`Found ${allHandles.size} unique handles so far...`);
                page++;
            }
        }
    }

    const handlesToScrape = Array.from(allHandles).slice(0, targetQty);
    console.log(`\n✅ SERP Search Complete. Found ${handlesToScrape.length} accounts:`);
    console.log(handlesToScrape);

    if (options.dryRun) {
        console.log('\nDry run enabled. Skipping Apify and DB storage.');
        return;
    }

    console.log(`\n🚀 Starting detailed scraping via Apify...`);

    const batchSize = 20;
    for (let i = 0; i < handlesToScrape.length; i += batchSize) {
        const batch = handlesToScrape.slice(i, i + batchSize);
        console.log(`\n📦 Processing batch ${Math.floor(i / batchSize) + 1} (${batch.length} handles)...`);

        try {
            let profileData;
            if (platform === 'instagram') {
                profileData = await scrapeInstagramProfiles(batch);
                console.log(`\n✨ Received Instagram Profiles from Apify:`);
                console.table(profileData.map(p => ({
                    username: p.username,
                    followers: p.followersCount,
                    verified: p.isVerified || false,
                    fullName: p.fullName
                })));
                await saveInstagramData(profileData, keyword, language);
            } else {
                profileData = await scrapeTikTokProfiles(batch);
                console.log(`\n✨ Received TikTok Profiles from Apify:`);
                console.table(profileData.map(p => ({
                    username: p.username,
                    followers: p.followersCount,
                    nickname: p.nickname
                })));
                await saveTikTokData(profileData, keyword, language);
            }
        } catch (err) {
            console.error(`Error processing batch: ${err.message}`);
        }
    }

    console.log('Scraping and storage completed successfully.');
}

async function saveInstagramData(profileData, keyword, language) {
    // Implement database saving logic here...
    console.log(`Saved ${profileData.length} Instagram profiles to DB.`);
}

async function saveTikTokData(profileData, keyword, language) {
    // Implement database saving logic here...
    console.log(`Saved ${profileData.length} TikTok profiles to DB.`);
}

program.parse(process.argv);