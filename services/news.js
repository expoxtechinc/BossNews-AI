const Parser = require("rss-parser");

const parser = new Parser();

const feeds = [
    "https://feeds.bbci.co.uk/news/rss.xml",
    "https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml",
    "https://www.aljazeera.com/xml/rss/all.xml",
    "https://apnews.com/hub/ap-top-news/rss.xml"
];

let usedLinks = new Set();

async function getLatestNews() {
    try {

        for (const feed of feeds) {

            const rss = await parser.parseURL(feed);

            if (!rss.items) continue;

            for (const item of rss.items) {

                if (!usedLinks.has(item.link)) {

                    usedLinks.add(item.link);

                    if (usedLinks.size > 500) {
                        usedLinks.clear();
                    }

                    return {
                        title: item.title,
                        link: item.link,
                        source: rss.title || "News"
                    };
                }
            }
        }

        return null;

    } catch (err) {

        console.log("News Error:", err.message);

        return null;

    }
}

module.exports = {
    getLatestNews
};
