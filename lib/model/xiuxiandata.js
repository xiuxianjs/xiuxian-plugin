import { keys } from "./keys.js";
import { existDataByKey, getDataJSONParseByKey, setDataJSONStringifyByKey } from "./DataControl.js";

// src/model/xiuxiandata.ts
/**
* 检查玩家存档是否存在
* @param userId 玩家QQ
* @returns
*/
function existplayer(usrid) {
	return existDataByKey(keys.player(usrid));
}
async function readPlayer(usrid) {
	return await getDataJSONParseByKey(keys.player(usrid));
}
async function readNajie(usrid) {
	return await getDataJSONParseByKey(keys.najie(usrid));
}
async function writeNajie(usrid, najie) {
	await setDataJSONStringifyByKey(keys.najie(usrid), najie);
}
async function writeIt(custom) {
	await setDataJSONStringifyByKey(keys.custom("custom"), custom);
}
async function writePlayer(usrQQ, player) {
	await setDataJSONStringifyByKey(keys.player(usrQQ), player);
}

export { existplayer, readNajie, readPlayer, writeIt, writeNajie, writePlayer };