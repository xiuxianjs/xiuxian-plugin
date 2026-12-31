import { getIoRedis } from "@alemonjs/db";

// src/model/DataControl.ts
/**
* @param key
* @returns
*/
const getDataJSONParseByKey = async (key) => {
	const redis = getIoRedis();
	if (!await redis.exists(key)) return null;
	const res = await redis.get(key);
	if (!res) return null;
	let data = null;
	try {
		data = JSON.parse(res);
	} catch (error) {
		logger.warn(error);
		return null;
	}
	if (!data) return null;
	return data;
};
/**
*
* @param key
* @returns
*/
const getDataByKey = async (key) => {
	const redis = getIoRedis();
	if (!await redis.exists(key)) return null;
	const res = await redis.get(key);
	if (!res) return null;
	return res;
};
const setDataByKey = async (key, data) => {
	const redis = getIoRedis();
	try {
		await redis.set(key, data);
		return true;
	} catch (error) {
		logger.warn(error);
		return false;
	}
};
const delDataByKey = async (key) => {
	const redis = getIoRedis();
	try {
		await redis.del(key);
		return true;
	} catch (error) {
		logger.warn(error);
		return false;
	}
};
/**
* @param key
* @param data
*/
const setDataJSONStringifyByKey = async (key, data) => {
	const redis = getIoRedis();
	try {
		await redis.set(key, JSON.stringify(data));
		return true;
	} catch (error) {
		logger.warn(error);
		return false;
	}
};
/**
* @param key
* @returns
*/
const existDataByKey = async (key) => {
	return await getIoRedis().exists(key) === 1;
};

export { delDataByKey, existDataByKey, getDataByKey, getDataJSONParseByKey, setDataByKey, setDataJSONStringifyByKey };