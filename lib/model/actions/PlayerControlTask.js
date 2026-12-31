import { getPushInfo, notUndAndNull } from "../common.js";
import { delDataByKey, setDataJSONStringifyByKey } from "../DataControl.js";
import "../index.js";
import { readDanyao, writeDanyao } from "../danyao.js";
import { readPlayer, writePlayer } from "../xiuxiandata.js";
import { addNajieThing, existNajieThing } from "../najie.js";
import { addExp, addExp2 } from "../economy.js";
import { setFileValue } from "../cultivation.js";
import { keysAction } from "../keys.js";
import { getDataList } from "../DataList.js";
import { pushMessage } from "../MessageSystem.js";
import { Text } from "alemonjs";

// src/model/actions/PlayerControlTask.ts
/**
* 基础配置常量
*/
const BASE_CONFIG = {
	SETTLEMENT_TIME_OFFSET: 12e4,
	TIME_CONVERSION: 6e4,
	MIN_CULTIVATION_TIME: 6e5,
	OPTIMAL_CULTIVATION_TIME: 18e5,
	MIN_WORK_TIME: 3e5,
	OPTIMAL_WORK_TIME: 9e5,
	BLOOD_RECOVERY_RATE: .02,
	ENLIGHTENMENT_CHANCE: .2,
	DEMON_CHANCE: .8,
	LUCKY_CHANCE: .2,
	UNLUCKY_CHANCE: .8,
	SPECIAL_CHANCE_MIN: .5,
	SPECIAL_CHANCE_MAX: .6,
	CULTIVATION_INCOME_MULTIPLIER: 13,
	WORK_INCOME_MULTIPLIER: 8
};
/**
* 收益曲线配置常量
*/
const INCOME_CURVE_CONFIG = {
	CULTIVATION: {
		GROWTH_DECAY_PERIOD: 30,
		MAX_EXTRA_GROWTH: .5,
		GROWTH_DECAY_BASE: 2
	},
	WORK: {
		GROWTH_DECAY_PERIOD: 15,
		MAX_EXTRA_GROWTH: .3,
		GROWTH_DECAY_BASE: 2
	}
};
/**
* 奖励系数配置
*/
const REWARD_MULTIPLIERS = {
	ENLIGHTENMENT_MIN: 45,
	ENLIGHTENMENT_MAX: 54,
	DEMON_MIN: 5,
	DEMON_MAX: 14,
	LUCKY_MIN: 40,
	LUCKY_MAX: 49,
	UNLUCKY_MIN: 5,
	UNLUCKY_MAX: 14,
	SPECIAL_MIN: 20,
	SPECIAL_MAX: 29
};
/**
* 道具效果配置
*/
const ITEM_EFFECTS = {
	MOJIE_MIBAO_XIUWEI_BONUS: .15,
	SHENJIE_MIBAO_QIXUE_BONUS: .1,
	MOJIE_THRESHOLD: 999,
	SHENJIE_THRESHOLD: 1,
	LEVEL_THRESHOLD: 41
};
/**
* 计算实际闭关时间（毫秒）
* @param action 动作记录
* @returns 实际闭关时间（毫秒）
*/
const calculateActualCultivationTime = (action) => {
	const now = Date.now();
	const startTime = action.end_time - action.time;
	const actualTime = now - startTime;
	logger.debug(`闭关时间计算 - 当前时间: ${now}, 结束时间: ${action.end_time}, 持续时间: ${action.time}, 开始时间: ${startTime}, 实际时间: ${actualTime}`);
	return Math.max(0, actualTime);
};
/**
* 计算实际降妖时间（毫秒）
* @param action 动作记录
* @returns 实际降妖时间（毫秒）
*/
const calculateActualWorkTime = (action) => {
	const now = Date.now();
	const startTime = action.end_time - action.time;
	const actualTime = now - startTime;
	logger.debug(`降妖时间计算 - 当前时间: ${now}, 结束时间: ${action.end_time}, 持续时间: ${action.time}, 开始时间: ${startTime}, 实际时间: ${actualTime}`);
	return Math.max(0, actualTime);
};
/**
* 计算闭关收益系数（30分钟后仍有增长，但增长变少）
* @param actualTime 实际闭关时间（毫秒）
* @returns 收益系数
*/
const calculateCultivationEfficiency = (actualTime) => {
	const timeMinutes = actualTime / BASE_CONFIG.TIME_CONVERSION;
	const optimalMinutes = BASE_CONFIG.OPTIMAL_CULTIVATION_TIME / BASE_CONFIG.TIME_CONVERSION;
	if (timeMinutes <= 10) return 0;
	if (timeMinutes <= optimalMinutes) return (timeMinutes - 10) / (optimalMinutes - 10);
	const excessTime = timeMinutes - optimalMinutes;
	return 1 + Math.log(1 + excessTime / INCOME_CURVE_CONFIG.CULTIVATION.GROWTH_DECAY_PERIOD) / Math.log(INCOME_CURVE_CONFIG.CULTIVATION.GROWTH_DECAY_BASE) * INCOME_CURVE_CONFIG.CULTIVATION.MAX_EXTRA_GROWTH;
};
/**
* 计算降妖收益系数（15分钟后仍有增长，但增长变少）
* @param actualTime 实际降妖时间（毫秒）
* @returns 收益系数
*/
const calculateWorkEfficiency = (actualTime) => {
	const timeMinutes = actualTime / BASE_CONFIG.TIME_CONVERSION;
	const optimalMinutes = BASE_CONFIG.OPTIMAL_WORK_TIME / BASE_CONFIG.TIME_CONVERSION;
	if (timeMinutes <= 5) return 0;
	if (timeMinutes <= optimalMinutes) return (timeMinutes - 5) / (optimalMinutes - 5);
	const excessTime = timeMinutes - optimalMinutes;
	return 1 + Math.log(1 + excessTime / INCOME_CURVE_CONFIG.WORK.GROWTH_DECAY_PERIOD) / Math.log(INCOME_CURVE_CONFIG.WORK.GROWTH_DECAY_BASE) * INCOME_CURVE_CONFIG.WORK.MAX_EXTRA_GROWTH;
};
/**
* 处理炼丹师丹药效果
* @param playerId 玩家ID
* @param dy 丹药数据
* @returns 丹药效果信息
*/
const handleDanyaoEffects = async (playerId, dy) => {
	let transformation = "修为";
	const beiyong4 = dy.beiyong4 ?? 0;
	if (dy.biguan > 0) {
		dy.biguan--;
		if (dy.biguan === 0) dy.biguanxl = 0;
	}
	if (dy.lianti > 0) {
		transformation = "血气";
		dy.lianti--;
	}
	if (dy.lianti <= 0) {
		dy.lianti = 0;
		dy.beiyong4 = 0;
	}
	await writeDanyao(playerId, dy);
	return {
		transformation,
		beiyong4
	};
};
/**
* 处理顿悟事件
* @param time 时间
* @param transformation 转化类型
* @param beiyong4 炼神之力系数
* @returns 顿悟结果
*/
const handleEnlightenment = (time, transformation, beiyong4) => {
	const rand = Math.trunc(Math.random() * 10) + REWARD_MULTIPLIERS.ENLIGHTENMENT_MIN;
	const otherExp = Math.trunc(rand * time);
	const qixue = Math.trunc(rand * time * beiyong4);
	let message = "";
	if (transformation === "血气") message = `\n本次闭关顿悟,受到炼神之力修正,额外增加血气:${qixue}`;
	else message = `\n本次闭关顿悟,额外增加修为:${otherExp}`;
	return {
		otherExp,
		qixue,
		message
	};
};
/**
* 处理走火入魔事件
* @param time 时间
* @param transformation 转化类型
* @param beiyong4 炼神之力系数
* @returns 走火入魔结果
*/
const handleDemonState = (time, transformation, beiyong4) => {
	const rand = Math.trunc(Math.random() * 10) + REWARD_MULTIPLIERS.DEMON_MIN;
	const otherExp = Math.trunc(-1 * rand * time);
	const qixue = Math.trunc(rand * time * beiyong4);
	let message = "";
	if (transformation === "血气") message = `\n由于你闭关时隔壁装修,导致你差点走火入魔,受到炼神之力修正,血气下降${qixue}`;
	else message = `\n由于你闭关时隔壁装修,导致你差点走火入魔,修为下降${Math.abs(otherExp)}`;
	return {
		otherExp,
		qixue,
		message
	};
};
/**
* 处理特殊道具效果
* @param playerId 玩家ID
* @param player 玩家数据
* @param xiuwei 基础修为
* @param time 时间
* @returns 道具效果结果
*/
const handleSpecialItems = async (playerId, player, xiuwei, time) => {
	let otherXiuwei = 0;
	let qixue = 0;
	let message = "";
	if (await existNajieThing(playerId, "魔界秘宝", "道具") && player.魔道值 > ITEM_EFFECTS.MOJIE_THRESHOLD) {
		otherXiuwei += Math.trunc(xiuwei * ITEM_EFFECTS.MOJIE_MIBAO_XIUWEI_BONUS * time);
		await addNajieThing(playerId, "魔界秘宝", "道具", -1);
		message += `\n消耗了道具[魔界秘宝],额外增加${otherXiuwei}修为`;
		await addExp(playerId, otherXiuwei);
	}
	if (await existNajieThing(playerId, "神界秘宝", "道具") && player.魔道值 < ITEM_EFFECTS.SHENJIE_THRESHOLD && (player.灵根?.type === "转生" || player.level_id > ITEM_EFFECTS.LEVEL_THRESHOLD)) {
		qixue = Math.trunc(xiuwei * ITEM_EFFECTS.SHENJIE_MIBAO_QIXUE_BONUS * time);
		await addNajieThing(playerId, "神界秘宝", "道具", -1);
		message += `\n消耗了道具[神界秘宝],额外增加${qixue}血气`;
		await addExp2(playerId, qixue);
	}
	return {
		otherXiuwei,
		qixue,
		message
	};
};
/**
* 处理闭关结算
* @param playerId 玩家ID
* @param action 动作状态
* @param player 玩家数据
* @param config 配置信息
* @param pushAddress 推送地址
* @param isGroup 是否群组
* @returns 是否处理成功
*/
const handleCultivationSettlement = async (playerId, action, player, config, options) => {
	const { pushAddress = "", isGroup = false, callback } = options;
	const msg = [];
	try {
		delDataByKey(keysAction.action(playerId));
		const actualCultivationTime = calculateActualCultivationTime(action);
		if (actualCultivationTime < BASE_CONFIG.MIN_CULTIVATION_TIME) {
			const message = `闭关时间不足，需要至少闭关10分钟才能获得收益。还需闭关${Math.ceil((BASE_CONFIG.MIN_CULTIVATION_TIME - actualCultivationTime) / 6e4)}分钟。`;
			msg.push(message);
		}
		const efficiency = calculateCultivationEfficiency(actualCultivationTime);
		if (efficiency === 0) {
			if (callback) {
				callback(msg.join(""));
				return true;
			} else {
				pushMessage({
					uid: playerId,
					cid: isGroup && pushAddress ? pushAddress : ""
				}, [Text(msg.join(""))]);
				return true;
			}
		}
		const levelInfo = (await getDataList("Level1")).find((item) => item.level_id === player.level_id);
		if (!levelInfo) return false;
		const nowLevelId = levelInfo.level_id;
		const size = config?.biguan?.size ?? 1;
		const baseXiuwei = Math.floor(size * nowLevelId * (player.修炼效率提升 + 1) * BASE_CONFIG.CULTIVATION_INCOME_MULTIPLIER);
		const blood = Math.floor(player.血量上限 * BASE_CONFIG.BLOOD_RECOVERY_RATE);
		const time = actualCultivationTime / BASE_CONFIG.TIME_CONVERSION;
		const xiuwei = baseXiuwei;
		const dy = await readDanyao(playerId);
		const { transformation, beiyong4 } = await handleDanyaoEffects(playerId, dy);
		const rand = Math.random();
		let otherExp = 0;
		let eventMessage = "";
		if (rand < BASE_CONFIG.ENLIGHTENMENT_CHANCE) {
			const result = handleEnlightenment(time, transformation, beiyong4);
			otherExp = result.otherExp;
			eventMessage = result.message;
		} else if (rand > BASE_CONFIG.DEMON_CHANCE) {
			const result = handleDemonState(time, transformation, beiyong4);
			otherExp = result.otherExp;
			eventMessage = result.message;
		}
		const itemResult = await handleSpecialItems(playerId, player, xiuwei, time);
		await setFileValue(playerId, Math.floor(blood * time), "当前血量");
		const baseFinalXiuwei = Math.floor(xiuwei * time + otherExp);
		const baseFinalQixue = Math.trunc(xiuwei * time * beiyong4);
		const finalXiuwei = Math.floor(baseFinalXiuwei * efficiency);
		const finalQixue = Math.trunc(baseFinalQixue * efficiency);
		if (transformation === "血气") await setFileValue(playerId, Math.floor(finalXiuwei * beiyong4), transformation);
		else await setFileValue(playerId, finalXiuwei, transformation);
		msg.push(eventMessage);
		msg.push(itemResult.message);
		if (transformation === "血气") msg.push(`\n受到炼神之力的影响,增加气血:${finalQixue},血量增加:${Math.floor(blood * time)}`);
		else msg.push(`\n增加修为:${finalXiuwei},血量增加:${Math.floor(blood * time)}`);
		if (callback) {
			callback(msg.join(""));
			return true;
		} else {
			pushMessage({
				uid: playerId,
				cid: isGroup && pushAddress ? pushAddress : ""
			}, [Text(msg.join(""))]);
			return true;
		}
	} catch (error) {
		logger.error(error);
		return false;
	}
};
/**
* 处理降妖结算
* @param playerId 玩家ID
* @param action 动作状态
* @param player 玩家数据
* @param config 配置信息
* @param pushAddress 推送地址
* @param isGroup 是否群组
* @returns 是否处理成功
*/
const handleWorkSettlement = async (playerId, action, player, config, options) => {
	const { pushAddress = "", isGroup = false, callback } = options;
	const msg = [];
	try {
		delDataByKey(keysAction.action(playerId));
		const actualWorkTime = calculateActualWorkTime(action);
		if (actualWorkTime < BASE_CONFIG.MIN_WORK_TIME) {
			const message = `降妖时间不足，需要至少降妖5分钟才能获得收益。还需降妖${Math.ceil((BASE_CONFIG.MIN_WORK_TIME - actualWorkTime) / 6e4)}分钟。`;
			msg.push(message);
		}
		const efficiency = calculateWorkEfficiency(actualWorkTime);
		if (efficiency === 0) {
			if (callback) {
				callback(msg.join(""));
				return true;
			} else {
				pushMessage({
					uid: playerId,
					cid: isGroup && pushAddress ? pushAddress : ""
				}, [Text(msg.join(""))]);
				return true;
			}
		}
		const levelInfo = (await getDataList("Level1")).find((item) => item.level_id === player.level_id);
		if (!levelInfo) return false;
		const nowLevelId = levelInfo.level_id;
		const size = config.work.size;
		const baseLingshi = Math.floor(size * nowLevelId * (1 + player.修炼效率提升) * .5 * BASE_CONFIG.WORK_INCOME_MULTIPLIER);
		const time = actualWorkTime / BASE_CONFIG.TIME_CONVERSION;
		const lingshi = baseLingshi;
		const rand = Math.random();
		let otherLingshi = 0;
		let otherQixue = 0;
		let eventMessage = "";
		if (rand < BASE_CONFIG.LUCKY_CHANCE) {
			const luckyRand = Math.trunc(Math.random() * 10) + REWARD_MULTIPLIERS.LUCKY_MIN;
			otherLingshi = Math.trunc(luckyRand * time);
			eventMessage = `\n降妖路上途径金银坊，一时手痒入场一掷：6 6 6，额外获得灵石${otherLingshi}`;
		} else if (rand > BASE_CONFIG.UNLUCKY_CHANCE) {
			const unluckyRand = Math.trunc(Math.random() * 10) + REWARD_MULTIPLIERS.UNLUCKY_MIN;
			otherLingshi = Math.trunc(-1 * unluckyRand * time);
			eventMessage = `\n途径盗宝团营地，由于你的疏忽,货物被人顺手牵羊,老板大发雷霆,灵石减少${Math.abs(otherLingshi)}`;
		} else if (rand > BASE_CONFIG.SPECIAL_CHANCE_MIN && rand < BASE_CONFIG.SPECIAL_CHANCE_MAX) {
			const specialRand = Math.trunc(Math.random() * 10) + REWARD_MULTIPLIERS.SPECIAL_MIN;
			otherLingshi = Math.trunc(-1 * specialRand * time);
			otherQixue = Math.trunc(-2 * specialRand * time);
			eventMessage = `\n归来途中经过怡红院，你抵挡不住诱惑，进去大肆消费了${Math.abs(otherLingshi)}灵石，早上醒来，气血消耗了${Math.abs(otherQixue)}`;
		}
		player.血气 += Math.floor(otherQixue);
		await writePlayer(playerId, player);
		const baseFinalLingshi = Math.trunc(lingshi * time + otherLingshi);
		const finalLingshi = Math.trunc(baseFinalLingshi * efficiency);
		await setFileValue(playerId, finalLingshi, "灵石");
		msg.push(eventMessage);
		msg.push(`\n降妖得到${finalLingshi}灵石`);
		if (callback) callback(msg.join(""));
		else pushMessage({
			uid: playerId,
			cid: isGroup && pushAddress ? pushAddress : ""
		}, [Text(msg.join(""))]);
		return true;
	} catch (error) {
		logger.error(error);
		return false;
	}
};
/**
* 处理单个玩家的状态
* @param playerId 玩家ID
* @param action 动作状态
* @param config 配置信息
* @returns 是否处理成功
*/
const processPlayerState = async (playerId, action, config) => {
	try {
		const { pushAddress, isGroup } = getPushInfo(action, playerId);
		const nowTime = Date.now();
		if (action.action === "天牢" && nowTime >= action.end_time) {
			action.action = "空闲";
			action.end_time = Date.now();
			await setDataJSONStringifyByKey(keysAction.action(playerId), action);
			pushMessage({
				uid: playerId,
				cid: isGroup && pushAddress ? pushAddress : ""
			}, [Text("\n天牢时间已到，你重获自由！")]);
			return true;
		}
		const actualCultivationTime = calculateActualCultivationTime(action);
		const actualWorkTime = calculateActualWorkTime(action);
		if (action.shutup === "0" && actualCultivationTime < BASE_CONFIG.MIN_CULTIVATION_TIME) {}
		if (action.working === "0" && actualWorkTime < BASE_CONFIG.MIN_WORK_TIME) {}
		let endTime = action.end_time;
		endTime = endTime - BASE_CONFIG.SETTLEMENT_TIME_OFFSET;
		if (nowTime > endTime) {
			const player = await readPlayer(playerId);
			if (!player || !notUndAndNull(player.level_id)) return false;
			let success = false;
			if (action.shutup === "0") success = await handleCultivationSettlement(playerId, action, player, config, {
				pushAddress,
				isGroup
			});
			if (action.working === "0") success = await handleWorkSettlement(playerId, action, player, config, {
				pushAddress,
				isGroup
			});
			return success;
		}
		return false;
	} catch (error) {
		logger.error(error);
		return false;
	}
};
/**
* 玩家控制任务 - 处理玩家闭关、降妖和天牢状态
* 遍历所有玩家，检查处于闭关、降妖或天牢状态的玩家，进行结算处理
* @description shutup、working 都为 0 时，不进行结算；天牢状态到期时自动设置为空闲
*/
const handelAction = async (playerId, action, { config }) => {
	try {
		if (!config) return;
		await processPlayerState(playerId, action, config);
	} catch (error) {
		logger.error(error);
	}
};

export { handelAction, handleCultivationSettlement, handleWorkSettlement };