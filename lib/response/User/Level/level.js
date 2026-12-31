import { getDataList } from "../../../model/DataList.js";
import { getConfig as getConfig$1 } from "../../../model/Config.js";
import { getString, setTimestamp, userKey } from "../../../model/utils/redisHelper.js";
import { notUndAndNull } from "../../../model/common.js";
import { existplayer, readPlayer, writePlayer } from "../../../model/xiuxiandata.js";
import { readEquipment, writeEquipment } from "../../../model/equipment.js";
import { addExp, addExp2, addHP } from "../../../model/economy.js";
import { addNajieThing } from "../../../model/najie.js";
import "../../../model/index.js";
import { Text, useSend } from "alemonjs";

// src/response/User/Level/level.ts
async function useLevelUp(e, luck = false) {
	const userId = e.UserId;
	const Send = useSend(e);
	if (!await existplayer(userId)) return false;
	if (await getString(userKey(userId, "game_action")) === "1") {
		Send(Text("修仙：游戏进行中..."));
		return false;
	}
	const player = await readPlayer(userId);
	const levelList = await getDataList("Level1");
	if (!levelList) return;
	if (levelList.find((item) => item.level_id === player.level_id).level === "渡劫期") {
		if (player.power_place === 0) Send(Text("你已度过雷劫，请感应仙门#登仙"));
		else Send(Text("请先渡劫！"));
		return false;
	}
	if (!notUndAndNull(player.level_id)) {
		Send(Text("请先#刷新信息"));
		return false;
	}
	const now_level_id = levelList.find((item) => item.level_id === player.level_id).level_id;
	if (now_level_id >= 51 && player.灵根.name !== "天五灵根" && player.灵根.name !== "垃圾五灵根" && player.灵根.name !== "九转轮回体" && player.灵根.name !== "九重魔功") {
		Send(Text("你灵根不齐，无成帝的资格！请先夺天地之造化，修补灵根后再来突破吧"));
		return false;
	}
	if (now_level_id === 64) return false;
	const now_exp = player.修为;
	const needEXP = levelList.find((item) => item.level_id === player.level_id).exp;
	if (now_exp < needEXP) {
		Send(Text(`修为不足,再积累${needEXP - now_exp}修为后方可突破`));
		return false;
	}
	const Time = (await getConfig$1("xiuxian", "xiuxian")).CD.level_up;
	const now_Time = Date.now();
	const shuangxiuTimeout = Math.floor(6e4 * Time);
	const last_time_raw = await getString(userKey(userId, "last_Levelup_time"));
	const last_time = last_time_raw ? parseInt(last_time_raw, 10) : 0;
	if (now_Time < last_time + shuangxiuTimeout) {
		const Couple_m = Math.trunc((last_time + shuangxiuTimeout - now_Time) / 60 / 1e3);
		const Couple_s = Math.trunc((last_time + shuangxiuTimeout - now_Time) % 6e4 / 1e3);
		Send(Text(`突破正在CD中，剩余cd:  ${Couple_m}分 ${Couple_s}秒`));
		return false;
	}
	const rand = Math.random();
	let prob = 1 - now_level_id / 65;
	if (luck) {
		Send(Text("你使用了幸运草，减少50%失败概率。"));
		prob = prob + (1 - prob) * .5;
		await addNajieThing(userId, "幸运草", "道具", -1);
	}
	if (player.breakthrough) {
		prob += .2;
		player.breakthrough = false;
		await writePlayer(userId, player);
	}
	if (rand > prob) {
		const bad_time = Math.random();
		if (bad_time > .9) {
			await addExp(userId, -1 * needEXP * .4);
			await setTimestamp(userId, "last_Levelup_time", now_Time);
			Send(Text("突然听到一声鸡叫,鸡..鸡..鸡...鸡你太美！！！是翠翎恐蕈，此地不适合突破，快跑！险些走火入魔，丧失了" + needEXP * .4 + "修为"));
			return false;
		} else if (bad_time > .8) {
			await addExp(userId, -1 * needEXP * .2);
			await setTimestamp(userId, "last_Levelup_time", now_Time);
			Send(Text("突破瓶颈时想到树脂满了,险些走火入魔，丧失了" + needEXP * .2 + "修为"));
			return false;
		} else if (bad_time > .7) {
			await addExp(userId, -1 * needEXP * .1);
			await setTimestamp(userId, "last_Levelup_time", now_Time);
			Send(Text("突破瓶颈时想起背后是药园，刚种下掣电树种子，不能被破坏了，打断突破，嘴角流血，丧失了" + needEXP * .1 + "修为"));
			return false;
		} else if (bad_time > .1) {
			await setTimestamp(userId, "last_Levelup_time", now_Time);
			Send(Text(`突破失败，不要气馁,等到${Time}分钟后再尝试吧`));
			return false;
		} else {
			await addExp(userId, -1 * needEXP * .2);
			await setTimestamp(userId, "last_Levelup_time", now_Time);
			Send(Text("突破瓶颈时想起怡红院里的放肆,想起了金银坊里的狂热,险些走火入魔，丧失了" + needEXP * .2 + "修为"));
			return false;
		}
	}
	const changzhuxianchonList = await getDataList("Changzhuxianchon");
	if (now_level_id < 42) {
		if (Math.random() < now_level_id / 60 * .5 / 5) {
			let random2 = Math.trunc(Math.random() * changzhuxianchonList.length);
			random2 = (Math.ceil((random2 + 1) / 5) - 1) * 5;
			Send(Text("修仙本是逆天而行,神明愿意降下自己的恩泽.这只[" + changzhuxianchonList[random2].name + "],将伴随与你,愿你修仙路上不再独身一人.`"));
			await addNajieThing(userId, changzhuxianchonList[random2].name, "仙宠", 1);
		}
	} else if (Math.random() < now_level_id / 60 * .5) {
		let random2 = Math.trunc(Math.random() * changzhuxianchonList.length);
		random2 = (Math.ceil((random2 + 1) / 5) - 1) * 5;
		Send(Text("修仙本是逆天而行,神明愿意降下自己的恩泽.这只[" + changzhuxianchonList[random2].name + "],将伴随与你,愿你修仙路上不再独身一人.`"));
		await addNajieThing(userId, changzhuxianchonList[random2].name, "仙宠", 1);
	}
	player.level_id = now_level_id + 1;
	player.修为 -= needEXP;
	await writePlayer(userId, player);
	const equipment = await readEquipment(userId);
	await writeEquipment(userId, equipment);
	await addHP(userId, 999999999999);
	const level = levelList.find((item) => item.level_id === player.level_id).level;
	Send(Text(`突破成功,当前境界为${level}`));
	await setTimestamp(userId, "last_Levelup_time", now_Time);
	return false;
}
async function userLevelMaxUp(e, luck) {
	const userId = e.UserId;
	const Send = useSend(e);
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("存在不存在"));
		return;
	}
	if (await getString(userKey(userId, "game_action")) === "1") {
		Send(Text("修仙：游戏进行中..."));
		return false;
	}
	if (!notUndAndNull(player.Physique_id)) {
		Send(Text("请先#刷新信息"));
		return false;
	}
	const levelMaxList = await getDataList("Level2");
	if (!levelMaxList) return;
	const now_level_id = levelMaxList.find((item) => item.level_id === player.Physique_id)?.level_id;
	const now_exp = player.血气;
	const needEXP = levelMaxList.find((item) => item.level_id === player.Physique_id)?.exp;
	if (now_exp < needEXP) {
		Send(Text(`血气不足,再积累${needEXP - now_exp}血气后方可突破`));
		return false;
	}
	if (now_level_id === 60) {
		Send(Text("你已突破至最高境界"));
		return false;
	}
	const Time = (await getConfig$1("xiuxian", "xiuxian")).CD.level_up;
	const now_Time = Date.now();
	const shuangxiuTimeout = Math.floor(6e4 * Time);
	const last_time_raw2 = await getString(userKey(userId, "last_LevelMaxup_time"));
	const last_time = last_time_raw2 ? Math.floor(Number(last_time_raw2)) : 0;
	if (now_Time < last_time + shuangxiuTimeout) {
		const Couple_m = Math.trunc((last_time + shuangxiuTimeout - now_Time) / 60 / 1e3);
		const Couple_s = Math.trunc((last_time + shuangxiuTimeout - now_Time) % 6e4 / 1e3);
		Send(Text(`突破正在CD中，剩余cd:  ${Couple_m}分 ${Couple_s}秒`));
		return false;
	}
	const rand = Math.random();
	let prob = 1 - now_level_id / 60;
	if (luck) {
		Send(Text("你使用了幸运草，减少50%失败概率。"));
		prob = prob + (1 - prob) * .5;
		await addNajieThing(userId, "幸运草", "道具", -1);
	}
	if (player.breakthroughBody) {
		prob += .2;
		player.breakthroughBody = false;
		await writePlayer(userId, player);
	}
	if (rand > prob) {
		const bad_time = Math.random();
		if (bad_time > .9) {
			await addExp2(userId, -1 * needEXP * .4);
			await setTimestamp(userId, "last_LevelMaxup_time", now_Time);
			Send(Text("突然听到一声鸡叫,鸡..鸡..鸡...鸡你太美！！！是翠翎恐蕈，此地不适合突破，快跑！险些走火入魔，丧失了" + needEXP * .4 + "血气"));
			return false;
		} else if (bad_time > .8) {
			await addExp2(userId, -1 * needEXP * .2);
			await setTimestamp(userId, "last_LevelMaxup_time", now_Time);
			Send(Text("突破瓶颈时想到树脂满了,险些走火入魔，丧失了" + needEXP * .2 + "血气"));
			return false;
		} else if (bad_time > .7) {
			await addExp2(userId, -1 * needEXP * .1);
			await setTimestamp(userId, "last_LevelMaxup_time", now_Time);
			Send(Text("突破瓶颈时想起背后是药园，刚种下掣电树种子，不能被破坏了，打断突破，嘴角流血，丧失了" + needEXP * .1 + "血气"));
			return false;
		} else if (bad_time > .1) {
			await setTimestamp(userId, "last_LevelMaxup_time", now_Time);
			Send(Text(`破体失败，不要气馁,等到${Time}分钟后再尝试吧`));
			return false;
		} else {
			await addExp2(userId, -1 * needEXP * .2);
			await setTimestamp(userId, "last_LevelMaxup_time", now_Time);
			Send(Text("突破瓶颈时想起怡红院里的放肆,想起了金银坊里的狂热,险些走火入魔，丧失了" + needEXP * .2 + "血气"));
			return false;
		}
	}
	const changzhuxianchonList2 = await getDataList("Changzhuxianchon");
	if (now_level_id < 42) {
		if (Math.random() < now_level_id / 60 * .5 / 5) {
			let random2 = Math.trunc(Math.random() * changzhuxianchonList2.length);
			random2 = (Math.ceil((random2 + 1) / 5) - 1) * 5;
			Send(Text("修仙本是逆天而行,神明愿意降下自己的恩泽.这只[" + changzhuxianchonList2[random2].name + "],将伴随与你,愿你修仙路上不再独身一人.`"));
			await addNajieThing(userId, changzhuxianchonList2[random2].name, "仙宠", 1);
		}
	} else if (Math.random() < now_level_id / 60 * .5) {
		let random2 = Math.trunc(Math.random() * changzhuxianchonList2.length);
		random2 = (Math.ceil((random2 + 1) / 5) - 1) * 5;
		Send(Text("修仙本是逆天而行,神明愿意降下自己的恩泽.这只[" + changzhuxianchonList2[random2].name + "],将伴随与你,愿你修仙路上不再独身一人.`"));
		await addNajieThing(userId, changzhuxianchonList2[random2].name, "仙宠", 1);
	}
	player.Physique_id = now_level_id + 1;
	player.血气 -= needEXP;
	await writePlayer(userId, player);
	const equipment = await readEquipment(userId);
	await writeEquipment(userId, equipment);
	await addHP(userId, 999999999999);
	const level = levelMaxList.find((item) => item.level_id === player.Physique_id).level;
	Send(Text(`突破成功至${level}`));
	await setTimestamp(userId, "last_LevelMaxup_time", now_Time);
	return false;
}

export { useLevelUp, userLevelMaxUp };