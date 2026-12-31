import Config_default, { getAppConfig } from "./Config.js";
import { Image, Text, sendToChannel, sendToUser } from "alemonjs";
import { getIoRedis } from "@alemonjs/db";

// src/model/api.ts
const redis = getIoRedis();
/**
* @param guild_id
* @param isGroup
* @param msg
* @returns
*/
function pushInfo(guildId, isGroup, msg) {
	let message = [];
	if (typeof msg === "string") message = format(Text(msg));
	else if (Buffer.isBuffer(msg)) message = format(Image(msg));
	else if (Array.isArray(msg)) {
		const list = msg.map((item) => typeof item === "string" ? Text(item) : item);
		message = format(...list);
	}
	if (message.length === 0) return;
	if (getAppConfig()?.close_proactive_message ?? false) return;
	if (isGroup) {
		sendToChannel(String(guildId), message);
		return;
	}
	sendToUser(String(guildId), message);
}

export { Config_default as config, getAppConfig, pushInfo, redis };