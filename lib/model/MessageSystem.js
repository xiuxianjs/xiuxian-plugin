import { keysAction } from "./keys.js";
import { getAppConfig } from "./Config.js";
import "./index.js";
import { Mention } from "alemonjs";
import { getIoRedis } from "@alemonjs/db";
import dayjs from "dayjs";

// src/model/MessageSystem.ts
/**
* 生成唯一的消息id（毫秒*1000+0~999，防并发同毫秒冲突）
*/
const createMessageId = () => {
	const now = dayjs().valueOf();
	const rand = Math.floor(Math.random() * 1e3);
	return String(now * 1e3 + rand);
};
/**
*
* @param botId
* @returns
*/
const getIdsByBotId = async () => {
	const redis = getIoRedis();
	const botId = getAppConfig()?.botId ?? "xiuxian";
	const cidsArr = await redis.smembers(keysAction.system("message:cids", botId));
	const uidsArr = await redis.smembers(keysAction.system("message:uids", botId));
	const midArr = await redis.smembers(keysAction.system("message:mid", botId));
	return {
		cids: new Set(cidsArr),
		uids: new Set(uidsArr),
		mids: new Set(midArr)
	};
};
const setIds = async ({ cid, uid, mid }) => {
	const botId = getAppConfig()?.botId ?? "xiuxian";
	const redis = getIoRedis();
	if (cid) await redis.sadd(keysAction.system("message:cids", botId), cid);
	if (uid) await redis.sadd(keysAction.system("message:uids", botId), uid);
	if (mid) await redis.sadd(keysAction.system("message:mid", botId), mid);
};
/**
* 写入消息到 Redis 的 zset，score 为当前时间戳
*/
async function setMessage(message) {
	const redis = getIoRedis();
	const now = dayjs().valueOf();
	const zsetKey = keysAction.system("message:zset", "g");
	message.id = message?.id || createMessageId();
	if (!message.id) return;
	if (!message.cid && !message.uid) return;
	if (!message.data) return;
	await redis.zadd(zsetKey, now, JSON.stringify(message));
}
/**
* 读取最近 N 分钟内的消息
*/
async function getRecentMessages(minutes = 5) {
	const redis = getIoRedis();
	const now = dayjs();
	const min = now.subtract(minutes, "minute").valueOf();
	const zsetKey = keysAction.system("message:zset", "g");
	return (await redis.zrangebyscore(zsetKey, min, now.valueOf())).map((str) => JSON.parse(str));
}
/**
*
*/
const clearOldMessages = async () => {
	const redis = getIoRedis();
	const now = dayjs();
	const zsetKey = keysAction.system("message:zset", "g");
	await redis.zremrangebyscore(zsetKey, 0, now.subtract(30, "minute").valueOf());
};
const getLastRunTime = async () => {
	const redis = getIoRedis();
	const botId = getAppConfig()?.botId ?? "xiuxian";
	const lastRunKey = keysAction.system("message:lasttime", botId);
	const lastRunStr = await redis.get(lastRunKey);
	return lastRunStr ? dayjs(Number(lastRunStr)) : null;
};
const setLastRunTime = async () => {
	const redis = getIoRedis();
	const botId = getAppConfig()?.botId ?? "xiuxian";
	const lastRunKey = keysAction.system("message:lasttime", botId);
	const time = dayjs();
	await redis.set(lastRunKey, time.valueOf());
};
/**
*
* @param param0
* @param data
*/
const pushMessage = ({ uid, cid }, data) => {
	if (cid && uid) {
		setMessage({
			id: "",
			uid: uid ?? "",
			cid: cid ?? "",
			data: JSON.stringify(format(Mention(uid), ...data))
		});
		return;
	}
	setMessage({
		id: "",
		uid: uid ?? "",
		cid: cid ?? "",
		data: JSON.stringify(format(...data))
	});
};

export { clearOldMessages, getIdsByBotId, getLastRunTime, getRecentMessages, pushMessage, setIds, setLastRunTime, setMessage };