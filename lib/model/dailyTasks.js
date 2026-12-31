import { redis } from "./api.js";
import "./index.js";
import { keysAction } from "./keys.js";
import { getDataByKey } from "./DataControl.js";
import { shijianc } from "./common.js";
import { readPlayer, writePlayer } from "./xiuxiandata.js";
import { readTiandibang, writeTiandibang } from "./tian.js";

// src/model/dailyTasks.ts
/**
* 每日任务系统
* 封装各项每日任务的状态检查功能
*/
function isDateParts(v) {
	return !!v && typeof v === "object" && "Y" in v && "M" in v && "D" in v;
}
function isSameDay(time1, time2) {
	const d1 = shijianc(time1);
	const d2 = shijianc(time2);
	return d1.Y === d2.Y && d1.M === d2.M && d1.D === d2.D;
}
function isDayChanged(a, b) {
	if (!a || !b) return true;
	return a.Y !== b.Y || a.M !== b.M || a.D !== b.D;
}
/**
* 检查签到状态
*/
async function checkSignStatus(userId) {
	const nowTime = Date.now();
	const lastSignRaw = await redis.get(keysAction.lastSignTime(userId));
	let completed = false;
	if (lastSignRaw) try {
		const lastSignStruct = JSON.parse(lastSignRaw);
		if (lastSignStruct && isSameDay(lastSignStruct.time, nowTime) && (lastSignStruct.sign === 1 || lastSignStruct.sign === 2)) completed = true;
	} catch (error) {
		console.error("检查签到状态解析错误", error);
	}
	const consecutiveDays = (await readPlayer(userId))?.连续签到天数 ?? 0;
	return {
		completed,
		consecutiveDays
	};
}
/**
* 检查每日比试状态
*/
async function checkBiwuStatus(userId) {
	const MAX_BIWU_PER_DAY = 3;
	const tiandibang = await readTiandibang();
	const playerIndex = tiandibang.findIndex((item) => item.qq === userId);
	if (playerIndex === -1) return {
		completed: false,
		currentCount: 0,
		maxCount: MAX_BIWU_PER_DAY,
		isRegistered: false,
		remainingCount: 0
	};
	const nowTime = (/* @__PURE__ */ new Date()).getTime();
	const Today = shijianc(nowTime);
	const timeStr = await redis.get(keysAction.lastBisaiTime(userId));
	let needsReset = false;
	if (timeStr === null) {
		await redis.set(keysAction.lastBisaiTime(userId), nowTime);
		needsReset = true;
	} else {
		const lastBisaiTime = shijianc(parseInt(timeStr, 10));
		if (Today.Y !== lastBisaiTime.Y || Today.M !== lastBisaiTime.M || Today.D !== lastBisaiTime.D) {
			await redis.set(keysAction.lastBisaiTime(userId), nowTime);
			needsReset = true;
		}
	}
	if (needsReset) {
		tiandibang[playerIndex].次数 = MAX_BIWU_PER_DAY;
		await writeTiandibang(tiandibang);
	}
	const remainingCount = typeof tiandibang[playerIndex].次数 === "number" ? Math.max(0, tiandibang[playerIndex].次数) : 0;
	const currentCount = MAX_BIWU_PER_DAY - remainingCount;
	return {
		completed: remainingCount === 0,
		currentCount,
		maxCount: MAX_BIWU_PER_DAY,
		isRegistered: true,
		remainingCount
	};
}
/**
* 检查开采灵脉状态
*/
async function checkExploitationStatus(userId) {
	const today = shijianc(Date.now());
	const lastsignTime = await getLastsignExplor(userId);
	let completed = false;
	if (isDateParts(today) && isDateParts(lastsignTime)) {
		if (today.Y === lastsignTime.Y && today.M === lastsignTime.M && today.D === lastsignTime.D) completed = true;
	}
	return { completed };
}
async function getLastsignExplor(userId) {
	const time = await getDataByKey(keysAction.getLastSignExplor(userId));
	if (time) {
		const parts = shijianc(Number(time));
		if (isDateParts(parts)) return parts;
	}
	return null;
}
/**
* 检查神兽赐福状态
*/
async function checkBeastBonusStatus(userId) {
	const today = shijianc(Date.now());
	const lastsignTime = await getLastsignBonus(userId);
	let completed = false;
	if (isDateParts(today) && isDateParts(lastsignTime)) {
		if (today.Y === lastsignTime.Y && today.M === lastsignTime.M && today.D === lastsignTime.D) completed = true;
	}
	return { completed };
}
async function getLastsignBonus(userId) {
	const time = await getDataByKey(keysAction.getLastSignBonus(userId));
	if (time) {
		const parts = shijianc(Number(time));
		if (isDateParts(parts)) return parts;
	}
	return null;
}
/**
* 根据灵根计算踏入神界的每日最大次数
*/
function getMaxShenjieCountByLinggen(player) {
	const linggenName = player?.灵根?.name;
	if (!linggenName) return 1;
	if (linggenName === "二转轮回体") return 2;
	else if (linggenName === "三转轮回体" || linggenName === "四转轮回体") return 3;
	else if (linggenName === "五转轮回体" || linggenName === "六转轮回体") return 4;
	else if (linggenName === "七转轮回体" || linggenName === "八转轮回体") return 4;
	else if (linggenName === "九转轮回体") return 5;
	return 1;
}
/**
* 检查踏入神界状态
*/
async function checkShenjieStatus(userId) {
	let player = await readPlayer(userId);
	if (!player) return {
		remainingCount: 0,
		maxCount: 1,
		isMojie: false,
		modaoValue: 0
	};
	const modaoValue = typeof player.魔道值 === "number" ? player.魔道值 : 0;
	if (modaoValue > 0) return {
		remainingCount: 0,
		maxCount: 0,
		isMojie: true,
		modaoValue
	};
	const now = Date.now();
	const today = shijianc(now);
	const lastTimeRaw = await redis.get(keysAction.lastDagongTime(userId));
	if (isDayChanged(today, lastTimeRaw ? shijianc(Number(lastTimeRaw)) : null)) {
		await redis.set(keysAction.lastDagongTime(userId), String(now));
		const newCount = getMaxShenjieCountByLinggen(player);
		player.神界次数 = newCount;
		await writePlayer(userId, player);
	}
	player = await readPlayer(userId);
	if (!player) return {
		remainingCount: 0,
		maxCount: 1,
		isMojie: false,
		modaoValue: 0
	};
	const maxCount = getMaxShenjieCountByLinggen(player);
	return {
		remainingCount: Math.max(0, typeof player.神界次数 === "number" ? player.神界次数 : maxCount),
		maxCount,
		isMojie: false,
		modaoValue: 0
	};
}
/**
* 获取所有每日任务状态
*/
async function getAllDailyTasksStatus(userId) {
	const [sign, biwu, exploitation, beastBonus, shenjie] = await Promise.all([
		checkSignStatus(userId),
		checkBiwuStatus(userId),
		checkExploitationStatus(userId),
		checkBeastBonusStatus(userId),
		checkShenjieStatus(userId)
	]);
	return {
		sign,
		biwu,
		exploitation,
		beastBonus,
		shenjie
	};
}

export { checkBeastBonusStatus, checkBiwuStatus, checkExploitationStatus, checkShenjieStatus, checkSignStatus, getAllDailyTasksStatus };