import { migrate } from "./versionManage.js";

// src/model/database/equipment.ts
const defaultsEquipment = {
	version: 1,
	value: {}
};
const versions = { 0: (oldData) => {
	const { version: _, ...rest } = oldData;
	return {
		value: rest,
		version: 1
	};
} };
/**
* 解析玩家数据
* @param dataStr
* @returns
*/
const parsePlayerData = (dataStr) => {
	return migrate(dataStr, defaultsEquipment, versions).value;
};

export { parsePlayerData };