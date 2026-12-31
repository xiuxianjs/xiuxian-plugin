import { screenshot } from "../image/index.js";
import { redis } from "./api.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "./DataControl.js";
import { getDataList } from "./DataList.js";
import "./index.js";
import { shijianc } from "./common.js";
import { readPlayer } from "./xiuxiandata.js";
import { getRedisKey, keys } from "./keys.js";

// src/model/tian.ts
/**
*
* @param wupin
*/
async function writeTiandibang(wupin) {
	await setDataJSONStringifyByKey(keys.tiandibang("tiandibang"), wupin);
}
/**
*
* @returns
*/
async function readTiandibang() {
	return await getDataJSONParseByKey(keys.tiandibang("tiandibang")) ?? [];
}
/**
*
* @param usrId
* @returns
*/
async function getLastbisai(usrId) {
	const timeStr = await redis.get(getRedisKey(String(usrId), "lastbisai_time"));
	if (timeStr !== null) return shijianc(parseInt(timeStr, 10));
	return false;
}
/**
*
* @param e
* @param jifen
* @returns
*/
async function getTianditangImage(e, jifen) {
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return;
	const commoditiesList = await getDataList("Tianditang");
	return await screenshot("tianditang", e.UserId, {
		name: player.名号,
		jifen,
		commodities_list: commoditiesList
	});
}

export { getLastbisai, getTianditangImage, readTiandibang, writeTiandibang };