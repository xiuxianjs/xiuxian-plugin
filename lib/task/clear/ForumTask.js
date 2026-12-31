import { keysLock } from "../../model/keys.js";
import { readForum, writeForum } from "../../model/trade.js";
import { addCoin } from "../../model/economy.js";
import "../../model/index.js";
import { withLock } from "../../model/locks.js";

// src/task/clear/ForumTask.ts
/**
* 基础配置常量
*/
const BASE_CONFIG = {
	FORUM_EXPIRY_DAYS: 3,
	MILLISECONDS_PER_DAY: 864e5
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
* 处理单个论坛记录
* @param record 论坛记录
* @param currentTime 当前时间
* @returns 是否处理成功
*/
const processForumRecord = async (record, currentTime) => {
	try {
		if (calculateDaysDifference(record.now_time, currentTime) < BASE_CONFIG.FORUM_EXPIRY_DAYS) return false;
		const userId = record.qq;
		const lingshi = record.whole;
		await addCoin(userId, lingshi);
		return true;
	} catch (error) {
		logger.error(error);
		return false;
	}
};
/**
* 处理论坛记录列表
* @param records 论坛记录列表
* @param currentTime 当前时间
* @returns 处理结果
*/
const processForumRecords = async (records, currentTime) => {
	let processedCount = 0;
	let errorCount = 0;
	const validRecords = [];
	for (const record of records) try {
		if (await processForumRecord(record, currentTime)) processedCount++;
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
* 过滤有效记录
* @param records 论坛记录列表
* @param currentTime 当前时间
* @returns 有效记录列表
*/
const filterValidRecords = (records, currentTime) => {
	return records.filter((record) => {
		return calculateDaysDifference(record.now_time, currentTime) < BASE_CONFIG.FORUM_EXPIRY_DAYS;
	});
};
const startTask = async () => {
	try {
		const forumRecords = await readForum();
		const currentTime = Date.now();
		if (!forumRecords || forumRecords.length === 0) return;
		await processForumRecords(forumRecords, currentTime);
		const validRecords = filterValidRecords(forumRecords, currentTime);
		await writeForum(validRecords);
	} catch (error) {
		logger.error(error);
	}
};
const executeBossBattleWithLock = async () => {
	const lockKey = keysLock.task("ForumTask");
	const result = await withLock(lockKey, async () => {
		await startTask();
	}, {
		timeout: 25e3,
		retryDelay: 100,
		maxRetries: 0,
		enableRenewal: true,
		renewalInterval: 1e4
	});
	if (!result.success) logger.warn("ForumTask lock failed:", result.error);
};
/**
* 论坛任务 - 处理论记录
* 读取记录，检查过期记录。
* 多个机器人使用一个数据，
* 需要锁来保持数据一致性
*/
const ForumTask = () => {
	const delay = Math.floor(Math.random() * 121) + 60;
	setTimeout(() => {
		executeBossBattleWithLock();
	}, delay * 1e3);
};

export { ForumTask };