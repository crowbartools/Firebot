"use strict";

const twitchRoles = [
    {
        id: "broadcaster",
        name: "Streamer",
        type: "twitch"
    },
    {
        id: "mod",
        name: "Moderator",
        type: "twitch"
    },
    {
        id: "editor",
        name: "Editor",
        type: "twitch"
    },
    {
        id: "vip",
        name: "VIP",
        type: "twitch"
    },
    {
        id: "sub",
        name: "Subscriber",
        type: "twitch"
    },
    {
        id: "tier1",
        name: "Tier 1 Sub",
        type: "twitch"
    },
    {
        id: "tier2",
        name: "Tier 2 Sub",
        type: "twitch"
    },
    {
        id: "tier3",
        name: "Tier 3 Sub",
        type: "twitch"
    },
    {
        id: "viewerlistbot",
        name: "Known Bot",
        type: "twitch"
    }
];

exports.getTwitchRoles = () => twitchRoles;
/**
 * @param {string} role
 * @returns {{id: string; name: string}}
 * */
exports.mapTwitchRole = (role) => {
    if (role === "founder") {
        return twitchRoles.find(r => r.id === 'sub');
    }
    return twitchRoles.find(r => r.id === role);
};
