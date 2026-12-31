import { getDataList } from "./DataList.js";
import { 宗门人数上限 } from "./settions.js";
import "./index.js";

// src/model/association.ts
/**
* 检查玩家是否可以加入宗门
* @param player 玩家数据
* @param association 宗门数据
* @param playerName 玩家名号（用于错误提示）
* @returns 检查结果
*/
async function checkPlayerCanJoinAssociation(player, association, playerName) {
	const name = playerName || "该玩家";
	const levelList = await getDataList("Level1");
	const levelEntry = levelList.find((item) => item.level_id === player.level_id);
	if (!levelEntry) return {
		success: false,
		message: `${name}境界数据缺失`
	};
	const nowLevelId = levelEntry.level_id;
	if (nowLevelId >= 42 && association.power === 0) return {
		success: false,
		message: `${name}已是仙人，无法加入凡界宗门`
	};
	if (nowLevelId < 42 && association.power === 1) return {
		success: false,
		message: `${name}还未飞升仙界，无法加入仙界宗门`
	};
	const minLevelId = Number(association.最低加入境界 || 0);
	if (minLevelId > nowLevelId) return {
		success: false,
		message: `${name}当前境界未达到宗门要求(需要${levelList.find((item) => item.level_id === minLevelId)?.level ?? "未知境界"})`
	};
	const members = Array.isArray(association.所有成员) ? association.所有成员 : [];
	const guildLevel = Number(association.宗门等级 ?? 1);
	const capIndex = Math.max(0, Math.min(宗门人数上限.length - 1, guildLevel - 1));
	if (宗门人数上限[capIndex] <= members.length) return {
		success: false,
		message: `${association.宗门名称}的弟子人数已经达到目前等级最大,无法加入`
	};
	return {
		success: true,
		levelEntry
	};
}

export { checkPlayerCanJoinAssociation };