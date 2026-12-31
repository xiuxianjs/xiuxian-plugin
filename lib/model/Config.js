import { __PATH_CONFIG, keysAction } from "./keys.js";
import { getConfigValue } from "alemonjs";
import { getIoRedis } from "@alemonjs/db";

// src/model/Config.ts
/**
*
* @param name
* @returns
*/
const hasConfig = async (name) => {
	return await getIoRedis().exists(keysAction.config(name)) > 0;
};
/**
*
* @param name
* @param data
* @returns
*/
const setConfig = async (name, data) => {
	try {
		await getIoRedis().set(keysAction.config(name), JSON.stringify(data));
		return true;
	} catch (error) {
		logger.error(error);
		return false;
	}
};
/**
* 深度合并两个对象，支持嵌套结构
* @param target 目标对象
* @param source 源对象
* @returns 合并后的对象
*/
function deepMerge(target, source) {
	if (Array.isArray(source)) return source;
	if (Array.isArray(target) && !Array.isArray(source)) return source;
	if (typeof target === "object" && target !== null && typeof source === "object" && source !== null) {
		const result = { ...target };
		for (const key in source) if (source[key] !== void 0) {
			if (source[key] && typeof source[key] === "object" && !Array.isArray(source[key])) result[key] = deepMerge(result[key] || {}, source[key]);
			else result[key] = source[key];
		}
		return result;
	}
	return source;
}
/**
* 获取配置，自动补充缺失的配置项
* @param _app 应用名称（兼容性参数）
* @param name 配置名称
* @returns 完整的配置对象
*/
async function getConfig(_app, name) {
	const redis = getIoRedis();
	const defaultData = __PATH_CONFIG[name];
	const curData = await redis.get(keysAction.config(name));
	if (curData) try {
		return deepMerge(defaultData, JSON.parse(curData));
	} catch (error) {
		logger.error(`解析配置 ${name} 失败:`, error);
		await setConfig(name, defaultData);
		return defaultData;
	}
	else {
		await setConfig(name, defaultData);
		return defaultData;
	}
}
/**
*
* @returns
*/
const getAppConfig = () => {
	return (getConfigValue() || {})["alemonjs-xiuxian"] || {};
};
var Config_default = { getConfig };
/**
* 兼容性函数：获取带botId的星阁相关key（已废弃，建议使用AuctionKeyManager）
* @deprecated 请使用 getAuctionKeyManager() 替代
*/
function getAuctionKeys(botId) {
	const actualBotId = botId ?? getAppConfig()?.botId ?? "default";
	return {
		AUCTION_OFFICIAL_TASK: keysAction.system("auctionofficialtask", actualBotId),
		AUCTION_GROUP_LIST: keysAction.system("auctionofficialtask_grouplist", actualBotId)
	};
}
const closeAuctionKeys = () => {
	const auctionKeys = getAuctionKeys();
	const redis = getIoRedis();
	redis.del(auctionKeys.AUCTION_OFFICIAL_TASK);
	redis.del(auctionKeys.AUCTION_GROUP_LIST);
};

export { closeAuctionKeys, Config_default as default, getAppConfig, getAuctionKeys, getConfig, hasConfig, setConfig };