import { convert2integer } from "./utils/number.js";
import { getRedisKey, keys, keysAction } from "./keys.js";
import { existDataByKey, getDataJSONParseByKey } from "./DataControl.js";
import { formatRemaining } from "./actionHelper.js";
import { Text, useSend } from "alemonjs";
import { getIoRedis } from "@alemonjs/db";
import dayjs from "dayjs";

// src/model/common.ts
function getRandomFromARR(arr) {
	return arr[Math.trunc(Math.random() * arr.length)];
}
const BaseAction = { action: "空闲" };
function sleep(time) {
	return new Promise((resolve) => setTimeout(resolve, time));
}
function timestampToTime(timestamp) {
	return dayjs(timestamp).format("YYYY-MM-DD HH:mm:ss");
}
function shijianc(time) {
	const date = new Date(time);
	return {
		Y: date.getFullYear(),
		M: date.getMonth() + 1,
		D: date.getDate(),
		h: date.getHours(),
		m: date.getMinutes(),
		s: date.getSeconds()
	};
}
async function getLastSign(usrId) {
	try {
		const redis = getIoRedis();
		const time = await redis.get(getRedisKey(usrId, "lastsign_time"));
		if (time) {
			if (time.startsWith("{")) return JSON.parse(time);
			else {
				const data = {
					time: parseInt(time),
					sign: 1
				};
				await redis.set(getRedisKey(usrId, "lastsign_time"), JSON.stringify(data));
				return data;
			}
		}
		return null;
	} catch (e) {
		logger.error(e);
		return null;
	}
}
async function getPlayerAction(usrId) {
	const raw = await getDataJSONParseByKey(getRedisKey(usrId, "action"));
	if (raw) return {
		...BaseAction,
		...raw
	};
	return BaseAction;
}
function notUndAndNull(obj) {
	return !isUndAndNull(obj);
}
function isUndAndNull(obj) {
	return obj === null || obj === void 0;
}
/**
* todo
* @param e
* @returns
*/
async function Go(e) {
	const userId = e.UserId;
	const Send = useSend(e);
	if (!await existDataByKey(keys.player(userId))) return 0;
	const gameAction = await getIoRedis().get(keysAction.gameAction(userId));
	if (gameAction && +gameAction === 1) {
		Send(Text("修仙：游戏进行中..."));
		return 0;
	}
	const action = await getDataJSONParseByKey(keysAction.action(userId));
	if (!action) return true;
	if (!action || action?.action === "空闲") return true;
	const actionEndTime = action?.end_time ?? 0;
	const nowTime = Date.now();
	if (nowTime <= actionEndTime) {
		const timeTuple = formatRemaining(actionEndTime - nowTime);
		Send(Text("正在" + action.action + "中,剩余时间:" + timeTuple));
		return 0;
	}
	return true;
}
var common_default = {
	getRandomFromARR,
	sleep,
	timestampToTime,
	shijianc,
	getLastsign: getLastSign,
	getPlayerAction,
	notUndAndNull,
	Go,
	convert2integer
};
/**
* 获取推送信息
* @param action 动作状态
* @param playerId 玩家ID
* @returns 推送信息
*/
const getPushInfo = (action, playerId) => {
	let pushAddress = playerId;
	let isGroup = false;
	if (notUndAndNull(action.group_id)) {
		isGroup = true;
		pushAddress = String(action.group_id);
	}
	return {
		pushAddress,
		isGroup
	};
};

export { BaseAction, Go, convert2integer, common_default as default, getLastSign, getPlayerAction, getPushInfo, getRandomFromARR, isUndAndNull, notUndAndNull, shijianc, sleep, timestampToTime };