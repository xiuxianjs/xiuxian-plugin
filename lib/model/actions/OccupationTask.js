import { notUndAndNull } from "../common.js";
import { delDataByKey, setDataJSONStringifyByKey } from "../DataControl.js";
import "../index.js";
import { readPlayer } from "../xiuxiandata.js";
import { keysAction } from "../keys.js";
import { calcEffectiveMinutes, mineJiesuan, plantJiesuan } from "./occupation.js";

// src/model/actions/OccupationTask.ts
/**
* 基础配置常量
*/
const BASE_CONFIG = {
	SETTLEMENT_TIME_OFFSET: 12e4,
	TIME_CONVERSION: 6e4,
	SETTLED_FLAG: 1,
	ACTIVE_FLAG: 1,
	INACTIVE_FLAG: "0"
};
/**
* 解析时间参数
* @param rawTime 原始时间参数
* @returns 分钟数
*/
const parseTime = (rawTime) => {
	const time = typeof rawTime === "string" ? parseInt(rawTime) : Number(rawTime);
	return isNaN(time) ? 0 : time / BASE_CONFIG.TIME_CONVERSION;
};
/**
* 获取推送地址
* @param action 动作状态
* @returns 推送地址
*/
const getPushAddress = (action) => {
	if ("group_id" in action && notUndAndNull(action.group_id)) return String(action.group_id);
};
/**
* 检查是否到达结算时间
* @param endTime 结束时间
* @returns 是否到达结算时间
*/
const isSettlementTime = (endTime) => {
	const settlementTime = endTime - BASE_CONFIG.SETTLEMENT_TIME_OFFSET;
	return Date.now() > settlementTime;
};
/**
* 重置所有状态
* @param action 动作状态
* @returns 重置后的状态
*/
const resetAllStates = (action) => {
	const resetAction = { ...action };
	resetAction.shutup = BASE_CONFIG.ACTIVE_FLAG;
	resetAction.working = BASE_CONFIG.ACTIVE_FLAG;
	resetAction.power_up = BASE_CONFIG.ACTIVE_FLAG;
	resetAction.Place_action = BASE_CONFIG.ACTIVE_FLAG;
	resetAction.Place_actionplus = BASE_CONFIG.ACTIVE_FLAG;
	delete resetAction.group_id;
	return resetAction;
};
/**
* 处理采药结算
* @param playerId 玩家ID
* @param action 动作状态
* @param pushAddress 推送地址
* @returns 结算结果
*/
const handlePlantSettlement = async (playerId, action, pushAddress) => {
	try {
		if (action.is_jiesuan === BASE_CONFIG.SETTLED_FLAG) return;
		const startTime = action.end_time - Number(action.time);
		const now = Date.now();
		const timeMin = calcEffectiveMinutes(startTime, action.end_time, now);
		await plantJiesuan(playerId, timeMin, pushAddress);
		const resetAction = resetAllStates(action);
		resetAction.is_jiesuan = BASE_CONFIG.SETTLED_FLAG;
		resetAction.plant = BASE_CONFIG.ACTIVE_FLAG;
		await setDataJSONStringifyByKey(keysAction.action(playerId), resetAction);
	} catch (error) {
		logger.error(error);
	}
};
/**
* 处理采矿结算
* @param playerId 玩家ID
* @param action 动作状态
* @param pushAddress 推送地址
* @returns 结算结果
*/
const handleMineSettlement = async (playerId, action, pushAddress) => {
	try {
		const playerRaw = await readPlayer(playerId);
		if (!playerRaw || Array.isArray(playerRaw)) return {
			success: false,
			message: "玩家数据无效"
		};
		if (!notUndAndNull(playerRaw.level_id)) return {
			success: false,
			message: "玩家等级数据无效"
		};
		const timeMin = parseTime(action.time);
		await mineJiesuan(playerId, timeMin, pushAddress);
		delDataByKey(keysAction.action(playerId));
	} catch (error) {
		logger.error(error);
	}
};
/**
* 处理单个玩家的职业状态
* @param playerId 玩家ID
* @param action 动作状态
* @returns 处理结果
* @description plant、mine 都为 0 时，不进行结算
*/
const processPlayerOccupation = async (playerId, action) => {
	try {
		const pushAddress = getPushAddress(action);
		if (action.plant === BASE_CONFIG.INACTIVE_FLAG && isSettlementTime(action.end_time)) await handlePlantSettlement(playerId, action, pushAddress);
		if (action.mine === BASE_CONFIG.INACTIVE_FLAG && isSettlementTime(action.end_time)) await handleMineSettlement(playerId, action, pushAddress);
	} catch (error) {
		logger.error(error);
	}
};
/**
* 职业任务 - 处理玩家采药和采矿状态
* 遍历所有玩家，检查处于采药或采矿状态的玩家，进行结算处理
*/
const handelAction = async (playerId, action) => {
	try {
		await processPlayerOccupation(playerId, action);
	} catch (error) {
		logger.error(error);
	}
};

export { handelAction };