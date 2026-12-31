import { keysLock } from "../../model/keys.js";
import { readExchange, writeExchange } from "../../model/trade.js";
import { addNajieThing } from "../../model/najie.js";
import "../../model/index.js";
import { withLock } from "../../model/locks.js";

// src/task/clear/ExchangeTask.ts
/**
* 基础配置常量
*/
const BASE_CONFIG = {
	EXCHANGE_EXPIRY_DAYS: 3,
	MILLISECONDS_PER_DAY: 864e5
};
/**
* 检查是否为旧格式记录
* @param record 兑换记录
* @returns 是否为旧格式
*/
const isLegacyRecord = (record) => {
	return record && typeof record === "object" && "now_time" in record;
};
/**
* 计算记录的天数差
* @param recordTime 记录时间
* @param currentTime 当前时间
* @returns 天数差
*/
const calculateDaysDifference = (recordTime, currentTime) => {
	return (currentTime - recordTime) / BASE_CONFIG.MILLISECONDS_PER_DAY;
};
/**
* 处理单个旧格式记录
* @param record 旧格式记录
* @param currentTime 当前时间
* @returns 是否处理成功
*/
const processLegacyRecord = async (record, currentTime) => {
	try {
		if (calculateDaysDifference(record.now_time, currentTime) < BASE_CONFIG.EXCHANGE_EXPIRY_DAYS) return false;
		const userId = record.qq;
		const item = record.thing;
		const quantity = record.aconut;
		await addNajieThing(userId, item.name, item.class, quantity, Number(item.pinji));
		return true;
	} catch (error) {
		logger.error(error);
		return false;
	}
};
/**
* 处理旧格式兑换记录
* @param records 兑换记录列表
* @param currentTime 当前时间
* @returns 处理结果
*/
const processLegacyRecords = async (records, currentTime) => {
	let processedCount = 0;
	let errorCount = 0;
	const validRecords = [];
	for (const record of records) try {
		if (await processLegacyRecord(record, currentTime)) processedCount++;
		else validRecords.push(record);
	} catch (error) {
		logger.error(error);
		errorCount++;
		validRecords.push(record);
	}
	return {
		success: processedCount > 0 || errorCount === 0,
		processedCount,
		errorCount,
		message: `处理了 ${processedCount} 条过期记录，${errorCount} 条记录处理失败`
	};
};
/**
* 验证记录格式
* @param records 兑换记录列表
* @returns 是否为旧格式记录列表
*/
const validateLegacyFormat = (records) => {
	if (!records || records.length === 0) return false;
	return isLegacyRecord(records[0]);
};
const startTask = async () => {
	try {
		const exchangeRecords = await readExchange();
		const currentTime = Date.now();
		if (!validateLegacyFormat(exchangeRecords)) return {
			success: true,
			processedCount: 0,
			errorCount: 0,
			message: "没有需要处理的旧格式兑换记录"
		};
		await processLegacyRecords(exchangeRecords, currentTime);
		const validRecords = exchangeRecords.filter((record) => {
			if (!isLegacyRecord(record)) return true;
			return calculateDaysDifference(record.now_time, currentTime) < BASE_CONFIG.EXCHANGE_EXPIRY_DAYS;
		});
		await writeExchange(validRecords);
	} catch (error) {
		logger.error(error);
	}
};
const executeBossBattleWithLock = async () => {
	const lockKey = keysLock.task("ExchangeTask");
	const result = await withLock(lockKey, async () => {
		await startTask();
	}, {
		timeout: 25e3,
		retryDelay: 100,
		maxRetries: 0,
		enableRenewal: true,
		renewalInterval: 1e4
	});
	if (!result.success) logger.warn("ExchangeTask lock failed:", result.error);
};
/**
* 兑换任务 - 处理兑换记录
* 读取兑换记录，检查过期记录并发放物品到用户纳戒
* 多个机器人使用一个数据，
* 需要锁来保持数据一致性
*/
const ExchangeTask = () => {
	const delay = Math.floor(Math.random() * 31) + 5;
	setTimeout(() => {
		executeBossBattleWithLock();
	}, delay * 1e3);
};

export { ExchangeTask };