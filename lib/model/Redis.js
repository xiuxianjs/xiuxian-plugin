import { getRedisKey } from "./keys.js";
import { getIoRedis } from "@alemonjs/db";

// src/model/Redis.ts
const setDataByUserId = async (userId, action, value) => {
	const redis = getIoRedis();
	const payload = typeof value === "string" || typeof value === "number" ? String(value) : JSON.stringify(value);
	return await redis.set(getRedisKey(userId, action), payload);
};

export { setDataByUserId };