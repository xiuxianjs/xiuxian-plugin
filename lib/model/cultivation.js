import { readPlayer, writePlayer } from "./xiuxiandata.js";
import { readItTyped } from "./duanzaofu.js";
import { addNajieThing, existNajieThing } from "./najie.js";
import { getRandomFromARR, notUndAndNull } from "./common.js";
import { 伪灵根概率, 体质概率, 圣体概率, 天灵根概率, 真灵根概率 } from "./settions.js";
import { keys } from "./keys.js";
import { getDataList } from "./DataList.js";
import { setDataJSONStringifyByKey } from "./DataControl.js";
import { Text, useSend } from "alemonjs";

// src/model/cultivation.ts
async function dujie(userId) {
	const player = await readPlayer(userId);
	if (!player) return 0;
	let newBlood = player.当前血量 / 1e5;
	let newDefense = player.防御 / 1e5;
	let newAttack = player.攻击 / 1e5;
	newBlood = newBlood * 4 / 10;
	newDefense = newDefense * 6 / 10;
	newAttack = newAttack * 2 / 10;
	let x = (newBlood + newDefense) * newAttack;
	if (player.灵根.type === "真灵根") x = x * 1.5;
	else if (player.灵根.type === "天灵根") x = x * 1.75;
	else x = x * 2;
	return Number(Number(x).toFixed(2));
}
async function LevelTask(e, power_n, power_m, power_Grade, aconut) {
	const userId = e.UserId;
	const Send = useSend(e);
	const msg = [Number(userId).toString()];
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("玩家数据不存在"));
		return 0;
	}
	let power_distortion = await dujie(userId);
	const yaocaolist = [
		"凝血草",
		"小吉祥草",
		"大吉祥草"
	];
	for (const j in yaocaolist) {
		if (await existNajieThing(userId, yaocaolist[j], "草药")) {
			msg.push(`[${yaocaolist[j]}]为你提高了雷抗\n`);
			power_distortion = Math.trunc(power_distortion * (1 + .2 * Number(j)));
			await addNajieThing(userId, yaocaolist[j], "草药", -1);
		}
		let variable = Math.random() * (power_m - power_n) + power_n;
		variable = variable + aconut / 10;
		variable = Number(variable);
		if (power_distortion >= variable) {
			if (aconut >= power_Grade) {
				player.power_place = 0;
				await writePlayer(userId, player);
				msg.push(`\n${player.名号}成功度过了第${aconut}道雷劫！可以#登仙，飞升仙界啦！`);
				Send(Text(msg.join("")));
				return 0;
			} else {
				const act = (variable - power_n) / (power_m - power_n);
				player.当前血量 = Math.trunc(player.当前血量 - player.当前血量 * act);
				await writePlayer(userId, player);
				msg.push(`\n本次雷伤：${variable.toFixed(2)}\n本次雷抗：${power_distortion}\n当前血量：${player.当前血量}\n${player.名号}成功度过了第${aconut}道雷劫！\n下一道雷劫在一分钟后落下！`);
				Send(Text(msg.join("")));
				return 1;
			}
		} else {
			player.当前血量 = 1;
			player.修为 = Math.trunc(player.修为 * .5);
			player.power_place = 1;
			await writePlayer(userId, player);
			msg.push(`\n本次雷伤${variable.toFixed(2)}\n本次雷抗：${power_distortion}\n第${aconut}道雷劫落下了，可惜${player.名号}未能抵挡，渡劫失败了！`);
			Send(Text(msg.join("")));
			return 0;
		}
	}
	return 0;
}
function sortBy(field) {
	return function(b, a) {
		return a[field] - b[field];
	};
}
async function getAllExp(userId) {
	const player = await readPlayer(userId);
	let sum_exp = 0;
	if (!notUndAndNull(player?.level_id)) return;
	const levelList = await getDataList("Level1");
	const now_level_id = levelList.find((item) => item.level_id === player.level_id)?.level_id;
	if (now_level_id < 65) for (let i = 1; i < now_level_id; i++) sum_exp += levelList.find((temp) => temp.level_id === i)?.exp || 0;
	else sum_exp = -999999999;
	sum_exp += player.修为;
	return sum_exp;
}
function getRandomRes(P) {
	if (P > 1) P = 1;
	if (P < 0) P = 0;
	return Math.random() < P;
}
async function getRandomTalent() {
	let talent;
	const data = { talent_list: await getDataList("Talent") };
	if (getRandomRes(.2)) talent = data.talent_list.filter((item) => item.type === "体质");
	else if (getRandomRes(.37 / (1 - .2))) talent = data.talent_list.filter((item) => item.type === "伪灵根");
	else if (getRandomRes(.29 / (1 - .37 - .2))) talent = data.talent_list.filter((item) => item.type === "真灵根");
	else if (getRandomRes(.08 / (1 - .29 - .37 - .2))) talent = data.talent_list.filter((item) => item.type === "天灵根");
	else if (getRandomRes(.01 / (1 - .29 - .37 - .2 - .08))) talent = data.talent_list.filter((item) => item.type === "圣体");
	else talent = data.talent_list.filter((item) => item.type === "变异灵根");
	return getRandomFromARR(talent);
}
async function setFileValue(userId, num, type) {
	const player = await readPlayer(userId);
	if (!player) return;
	const currentRaw = player[type];
	let newNum = (typeof currentRaw === "number" ? currentRaw : 0) + num;
	if (type === "当前血量" && newNum > player.血量上限) newNum = player.血量上限;
	player[type] = newNum;
	setDataJSONStringifyByKey(keys.player(userId), player);
}
/**
* 根据物品名在各类数据源中检索物品定义
* 说明：
* - 先在主类目（装备/丹药/道具/功法/草药/限时/新增丹药/仙宠/仙宠口粮/锻造材料/杂类）中检索；
* - 若未命中，再在锻造装备类目（锻造武器/锻造护具/锻造宝物）与杂类中继续检索；
* - 为支持带数字的物品名（如“仙器3”），二次检索时会去除名称中的数字进行匹配。
* 修复：补充锻造装备数据源（Duanzhaowuqi/Duanzhaohuju/Duanzhaobaowu），以解决如“华山魔砂”无法识别的问题。
* @param thingName 物品名称
* @returns 命中则返回物品对象；否则返回 false
*/
async function foundthing(thingName) {
	const primaryGroups = [
		"equipment_list",
		"danyao_list",
		"daoju_list",
		"gongfa_list",
		"caoyao_list",
		"timegongfa_list",
		"timeequipmen_list",
		"timedanyao_list",
		"newdanyao_list",
		"xianchon",
		"xianchonkouliang",
		"duanzhaocailiao",
		"zalei"
	];
	const data = {
		equipment_list: await getDataList("Equipment"),
		danyao_list: await getDataList("Danyao"),
		daoju_list: await getDataList("Daoju"),
		gongfa_list: await getDataList("Gongfa"),
		caoyao_list: await getDataList("Caoyao"),
		timegongfa_list: await getDataList("TimeGongfa"),
		timeequipmen_list: await getDataList("TimeEquipment"),
		timedanyao_list: await getDataList("TimeDanyao"),
		newdanyao_list: await getDataList("NewDanyao"),
		xianchon: await getDataList("Xianchon"),
		xianchonkouliang: await getDataList("Xianchonkouliang"),
		duanzhaocailiao: await getDataList("Duanzhaocailiao"),
		duanzhaowuqi: await getDataList("Duanzhaowuqi"),
		duanzhaohuju: await getDataList("Duanzhaohuju"),
		duanzhaobaowu: await getDataList("Duanzhaobaowu"),
		zalei: await getDataList("Zalei")
	};
	const hasName = (obj) => typeof obj === "object" && obj !== null && "name" in obj;
	for (const key of primaryGroups) {
		const arr = data[key];
		if (Array.isArray(arr)) {
			for (const j of arr) if (hasName(j) && j.name === thingName) return j;
		}
	}
	const customList = await readItTyped();
	if (Array.isArray(customList)) {
		for (const j of customList) if (hasName(j) && j.name === thingName) return j;
	}
	const simplifiedName = thingName.replace(/[0-9]+/g, "").trim();
	for (const key of [
		"duanzhaowuqi",
		"duanzhaohuju",
		"duanzhaobaowu",
		"zalei"
	]) {
		const arr = data[key];
		if (Array.isArray(arr)) {
			for (const j of arr) if (hasName(j) && j.name === simplifiedName) return j;
		}
	}
	return false;
}
var cultivation_default = {
	LevelTask,
	dujie,
	sortBy,
	getAllExp,
	getRandomTalent,
	getRandomRes,
	setFileValue,
	foundthing
};

export { LevelTask, cultivation_default as default, dujie, foundthing, getAllExp, getRandomRes, getRandomTalent, setFileValue, sortBy };