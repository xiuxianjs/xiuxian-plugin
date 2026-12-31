import { keys } from "./keys.js";
import { readAll } from "./duanzaofu.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "./DataControl.js";

// src/model/danyao.ts
const baseData = {
	biguan: 0,
	biguanxl: 0,
	xingyun: 0,
	lianti: 0,
	ped: 0,
	modao: 0,
	beiyong1: 0,
	beiyong2: 0,
	beiyong3: 0,
	beiyong4: 0,
	beiyong5: 0
};
/**
* 读取玩家丹药列表。
* 兼容旧版本：历史上可能以“单个对象(聚合状态)”形式存储，而不是数组。
* 如果解析结果不是数组，则包装为数组；若是 null/其它类型，返回空数组。
*/
async function readDanyao(userId) {
	return await getDataJSONParseByKey(keys.danyao(userId)) ?? baseData;
}
async function writeDanyao(userId, data) {
	await setDataJSONStringifyByKey(keys.danyao(userId), data);
}
var danyao_default = {
	readDanyao,
	writeDanyao,
	readAll
};

export { danyao_default as default, readAll, readDanyao, writeDanyao };