const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "../database/subscriptions.json");

function load() {
    try {
        return JSON.parse(fs.readFileSync(FILE));
    } catch {
        return {};
    }
}

function save(data) {
    fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

function subscribe(id, topic) {
    const db = load();

    if (!db[id]) db[id] = [];

    if (!db[id].includes(topic)) {
        db[id].push(topic);
    }

    save(db);
}

function unsubscribe(id, topic) {
    const db = load();

    if (!db[id]) return;

    db[id] = db[id].filter(t => t !== topic);

    save(db);
}

function getSubscriptions(id) {
    const db = load();
    return db[id] || [];
}

module.exports = {
    subscribe,
    unsubscribe,
    getSubscriptions
};
