import { keys } from "../keys.js";
import { getDataByKey, setDataJSONStringifyByKey } from "../DataControl.js";

// src/model/utils/safe.ts
function safeParse(s, fallback) {
	if (!s) return fallback;
	try {
		return JSON.parse(s);
	} catch {
		return fallback;
	}
}
var PlayerRepo = class {
	/**
	* 获取玩家原始字符串数据
	* @param id 玩家ID
	* @returns 原始字符串数据或null
	*/
	getRaw(id) {
		return getDataByKey(keys.player(id));
	}
	/**
	* 获取玩家对象数据
	* @param id 玩家ID
	* @returns 解析后的对象或null
	*/
	async getObject(id) {
		const raw = await this.getRaw(id);
		if (!raw) return null;
		return safeParse(raw, null);
	}
	async setObject(id, obj) {
		await setDataJSONStringifyByKey(keys.player(id), obj);
	}
	async atomicAdjust(id, field, delta) {
		if (!delta) return null;
		const obj = await this.getObject(id);
		if (!obj) return null;
		if (Array.isArray(obj)) return null;
		const newValue = Number(obj[field] ?? 0) + delta;
		obj[field] = newValue;
		await this.setObject(id, obj);
		return newValue;
	}
};
const playerRepo = new PlayerRepo();

export { PlayerRepo, playerRepo, safeParse };