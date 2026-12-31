import { redis } from "../api.js";
import { notUndAndNull } from "../common.js";
import { setDataJSONStringifyByKey } from "../DataControl.js";
import { zdBattle } from "../battle.js";
import { addNajieThing } from "../najie.js";
import { existshop, readShop, writeShop } from "../shop.js";
import { keysAction } from "../keys.js";
import { screenshot } from "../../image/index.js";
import { getAvatar } from "../utils/utilsx.js";
import { getAuctionKeyManager } from "../auction.js";
import "../index.js";
import { pushMessage } from "../MessageSystem.js";
import { Image, Text } from "alemonjs";

// src/model/actions/Xijietask.ts
const onXijie = async (playerId, action, npcList) => {
	let pushAddress;
	let isGroup = false;
	if (Object.prototype.hasOwnProperty.call(action, "group_id")) {
		if (notUndAndNull(action.group_id)) {
			isGroup = true;
			pushAddress = action.group_id;
		}
	}
	const msg = [];
	let endTime = action.end_time;
	const nowTime = Date.now();
	const durRaw = typeof action.time === "number" ? action.time : parseInt(String(action.time ?? 0), 10);
	endTime = endTime - (isNaN(durRaw) ? 0 : durRaw) + 6e5;
	if (typeof endTime === "number" && nowTime >= endTime) {
		const weizhi = action.Place_address;
		if (!weizhi) return;
		let i = 0;
		for (; i < npcList.length; i++) if (npcList[i].name === weizhi.name) break;
		const playerA = action.playerA;
		let monsterLength;
		let monsterIndex;
		let monster;
		if (weizhi.Grade === 1) {
			monsterLength = npcList[i].one.length;
			monsterIndex = Math.trunc(Math.random() * monsterLength);
			monster = npcList[i].one[monsterIndex];
		} else if (weizhi.Grade === 2) {
			monsterLength = npcList[i].two.length;
			monsterIndex = Math.trunc(Math.random() * monsterLength);
			monster = npcList[i].two[monsterIndex];
		} else {
			monsterLength = npcList[i].three.length;
			monsterIndex = Math.trunc(Math.random() * monsterLength);
			monster = npcList[i].three[monsterIndex];
		}
		const playerB = {
			名号: monster.name,
			攻击: Math.floor(monster.atk * playerA.攻击),
			防御: Math.floor(monster.def * playerA.防御 / (1 + weizhi.Grade * .05)),
			当前血量: Math.floor(monster.blood * playerA.当前血量 / (1 + weizhi.Grade * .05)),
			暴击率: monster.baoji,
			灵根: monster.灵根
		};
		let dataBattle;
		let lastMessage = "";
		const talent = playerA.灵根;
		const getTalentName = (t) => typeof t === "object" && t !== null && "name" in t ? String(t.name) : "凡灵根";
		const getTalentType = (t) => typeof t === "object" && t !== null && "type" in t ? String(t.type) : "普通";
		const getTalentRate = (t) => typeof t === "object" && t !== null && "法球倍率" in t ? Number(t.法球倍率) || 1 : 1;
		const dataBattleA = {
			名号: playerA.名号,
			攻击: playerA.攻击,
			防御: playerA.防御,
			当前血量: playerA.当前血量,
			暴击率: playerA.暴击率 ?? .05,
			灵根: {
				name: getTalentName(talent),
				type: getTalentType(talent),
				法球倍率: getTalentRate(talent)
			}
		};
		if ((playerA.魔值 ?? 0) === 0) {
			dataBattle = await zdBattle(dataBattleA, playerB);
			lastMessage += playerA.名号 + "悄悄靠近" + playerB.名号;
			playerA.当前血量 += dataBattle.A_xue;
		} else {
			dataBattle = await zdBattle(playerB, dataBattleA);
			lastMessage += playerA.名号 + "杀气过重,被" + playerB.名号 + "发现了";
			playerA.当前血量 += dataBattle.B_xue;
		}
		const msgg = dataBattle.msg;
		const winA = `${playerA.名号}击败了${playerB.名号}`;
		const winB = `${playerB.名号}击败了${playerA.名号}`;
		try {
			const playerAInfo = {
				id: playerId,
				name: dataBattleA?.名号,
				avatar: getAvatar(playerId),
				power: playerA.攻击 * playerA.防御,
				hp: dataBattleA?.当前血量 ?? 0,
				maxHp: playerA.血量上限 ?? playerA.当前血量
			};
			const playerBInfo = {
				id: "1715713638",
				name: playerB?.名号,
				avatar: getAvatar("1715713638"),
				power: playerB.攻击 * playerB.防御,
				hp: playerB?.当前血量 ?? 0,
				maxHp: playerB.当前血量
			};
			const img = await screenshot("CombatResult", playerId, {
				msg: msgg,
				playerA: playerAInfo,
				playerB: playerBInfo,
				result: msgg.includes(winA) ? "A" : msgg.includes(winB) ? "B" : "draw"
			});
			if (Buffer.isBuffer(img)) pushMessage({
				uid: playerId,
				cid: isGroup && pushAddress ? pushAddress : ""
			}, [Image(img)]);
		} catch (error) {
			logger.error(error);
		}
		const arr = action;
		if (msgg.find((item) => item === winA)) {
			const actionTime = 6e5;
			arr.playerA = playerA;
			arr.action = "搜刮";
			arr.end_time = Date.now() + actionTime;
			arr.time = actionTime;
			arr.xijie = "-1";
			lastMessage += ",经过一番战斗,击败对手,剩余" + playerA.当前血量 + "血量,开始搜刮物品";
		} else if (msgg.find((item) => item === winB)) {
			const num = weizhi.Grade;
			lastMessage += ",经过一番战斗,败下阵来,被抓进了地牢\n在地牢中你找到了秘境之匙x" + num;
			await addNajieThing(playerId, "秘境之匙", "道具", num);
			delete arr.group_id;
			const shop = await readShop();
			for (i = 0; i < shop.length; i++) if (shop[i].name === weizhi.name) {
				shop[i].state = 0;
				break;
			}
			await writeShop(shop);
			const actionTime = 36e5;
			arr.action = "禁闭";
			arr.xijie = "1";
			arr.end_time = Date.now() + actionTime;
			const groupListKey = await getAuctionKeyManager().getAuctionGroupListKey();
			const groupList = await redis.smembers(groupListKey);
			for (const groupId of groupList) pushMessage({ cid: groupId }, [Text(msg.join(""))]);
		}
		await setDataJSONStringifyByKey(keysAction.action(playerId), arr);
		msg.push("\n" + lastMessage);
		pushMessage({
			uid: playerId,
			cid: isGroup && pushAddress ? pushAddress : ""
		}, [Text(msg.join(""))]);
	}
};
const onXijieNext = async (playerId, action) => {
	let pushAddress;
	let isGroup = false;
	if (Object.prototype.hasOwnProperty.call(action, "group_id")) {
		if (notUndAndNull(action.group_id)) {
			isGroup = true;
			pushAddress = action.group_id;
		}
	}
	const msg = [];
	let endTime = action.end_time;
	const nowTime = Date.now();
	const dur2Raw = typeof action.time === "number" ? action.time : parseInt(String(action.time ?? 0), 10);
	endTime = endTime - (isNaN(dur2Raw) ? 0 : dur2Raw) + 3e5;
	if (typeof endTime === "number" && nowTime >= endTime) {
		const weizhi = action.Place_address;
		if (!weizhi) return;
		let thing = await existshop(weizhi.name);
		const arr = action;
		let lastMessage = "";
		const thingName = [];
		let shop = await readShop();
		let i = 0;
		for (; i < shop.length; i++) if (shop[i].name === weizhi.name) break;
		if (!thing) lastMessage += "已经被搬空了";
		else {
			let x = (Number(shop[i].Grade ?? 0) || 0) * 2;
			while (x > 0 && thing !== false) {
				const t = (() => {
					const thingIndex = Math.trunc(Math.random() * thing.length);
					return thing[thingIndex];
				})();
				thingName.push(t);
				shop = await readShop();
				for (let j = 0; j < shop[i].one.length; j++) if (shop[i].one[j].name === t.name && shop[i].one[j].数量 > 0) {
					shop[i].one[j].数量 = 0;
					await writeShop(shop);
					break;
				}
				thing = await existshop(weizhi.name);
				x--;
			}
			lastMessage += "经过一番搜寻" + arr.playerA.名号 + "找到了";
			for (let j = 0; j < thingName.length; j++) lastMessage += "\n" + thingName[j].name + " x " + thingName[j].数量;
			lastMessage += "\n刚出门就被万仙盟的人盯上了,他们仗着人多，你一人无法匹敌，于是撒腿就跑";
		}
		/**
		* 进入逃跑阶段
		*/
		const handelTaopao = () => {
			arr.action = "逃跑";
			const actionTime = 18e5;
			arr.end_time = Date.now() + actionTime;
			arr.time = actionTime;
			arr.xijie = "-2";
			arr.thing = thingName;
			const gradeNumFinal = Number(action.Place_address?.Grade ?? 0) || 0;
			arr.cishu = gradeNumFinal + 1;
		};
		handelTaopao();
		await setDataJSONStringifyByKey(keysAction.action(playerId), arr);
		msg.push("\n" + lastMessage);
		pushMessage({
			uid: playerId,
			cid: isGroup && pushAddress ? pushAddress : ""
		}, [Text(msg.join(""))]);
	}
};
/**
* @description xijie 为 0 时，进行洗劫,洗劫成功后，不进行结算
* @param playerId
* @param action
* @returns
*/
const handelAction = (playerId, action, { npcList }) => {
	try {
		if (!npcList || npcList.length === 0) return;
		if (action.xijie === "0") onXijie(playerId, action, npcList);
		else if (action.xijie === "-1") onXijieNext(playerId, action);
	} catch (error) {
		logger.error(error);
	}
};

export { handelAction };