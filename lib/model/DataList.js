import 灵根列表_default from "../resources/data/item/灵根列表.js";
import 怪物列表_default from "../resources/data/item/怪物列表.js";
import 商品列表_default from "../resources/data/item/商品列表.js";
import 练气境界_default from "../resources/data/Level/练气境界.js";
import 积分商城_default from "../resources/data/item/积分商城.js";
import 炼体境界_default from "../resources/data/Level/炼体境界.js";
import 装备列表_default from "../resources/data/item/装备列表.js";
import 丹药列表_default from "../resources/data/item/丹药列表.js";
import 炼丹师丹药_default from "../resources/data/item/炼丹师丹药.js";
import 道具列表_default from "../resources/data/item/道具列表.js";
import 功法列表_default from "../resources/data/item/功法列表.js";
import 草药列表_default from "../resources/data/item/草药列表.js";
import 地点列表_default from "../resources/data/item/地点列表.js";
import 洞天福地_default from "../resources/data/item/洞天福地.js";
import 宗门秘境_default from "../resources/data/item/宗门秘境.js";
import 禁地列表_default from "../resources/data/item/禁地列表.js";
import 仙境列表_default from "../resources/data/item/仙境列表.js";
import 限定仙府_default from "../resources/data/Timelimit/限定仙府.js";
import 限定功法_default from "../resources/data/Timelimit/限定功法.js";
import 限定装备_default from "../resources/data/Timelimit/限定装备.js";
import 限定丹药_default from "../resources/data/Timelimit/限定丹药.js";
import 职业列表_default from "../resources/data/occupation/职业列表.js";
import experience_default from "../resources/data/occupation/experience.js";
import 炼丹配方_default from "../resources/data/occupation/炼丹配方.js";
import 装备图纸_default from "../resources/data/occupation/装备图纸.js";
import 八品_default from "../resources/data/item/八品.js";
import 星阁拍卖行列表_default from "../resources/data/item/星阁拍卖行列表.js";
import 天地堂_default from "../resources/data/item/天地堂.js";
import 常驻仙宠_default from "../resources/data/item/常驻仙宠.js";
import 仙宠列表_default from "../resources/data/item/仙宠列表.js";
import 仙宠口粮列表_default from "../resources/data/item/仙宠口粮列表.js";
import npc列表_default from "../resources/data/item/npc列表.js";
import shop列表_default from "../resources/data/item/shop列表.js";
import 青龙_default from "../resources/data/Timelimit/青龙.js";
import 麒麟_default from "../resources/data/Timelimit/麒麟.js";
import 玄武朱雀白虎_default from "../resources/data/Timelimit/玄武朱雀白虎.js";
import 魔界列表_default from "../resources/data/item/魔界列表.js";
import 兑换列表_default from "../resources/data/item/兑换列表.js";
import 神界列表_default from "../resources/data/item/神界列表.js";
import 技能列表1_default from "../resources/data/item/技能列表1.js";
import 技能列表2_default from "../resources/data/item/技能列表2.js";
import 强化列表_default from "../resources/data/item/强化列表.js";
import 锻造材料_default from "../resources/data/item/锻造材料.js";
import 锻造武器_default from "../resources/data/item/锻造武器.js";
import 锻造护具_default from "../resources/data/item/锻造护具.js";
import 锻造宝物_default from "../resources/data/item/锻造宝物.js";
import 隐藏灵根_default from "../resources/data/item/隐藏灵根.js";
import 锻造杂类_default from "../resources/data/item/锻造杂类.js";
import 技能列表_default from "../resources/data/item/技能列表.js";
import updateRecord_default from "../resources/data/updateRecord.js";
import MothMarket_default from "../resources/data/item/MothMarket.js";
import { __PATH } from "./keys.js";
import { getIoRedis } from "@alemonjs/db";

// src/model/DataList.ts
const DATA_LIST = {
	Talent: 灵根列表_default,
	Monster: 怪物列表_default,
	Commodity: 商品列表_default,
	Level1: 练气境界_default,
	ScoreShop: 积分商城_default,
	Level2: 炼体境界_default,
	Equipment: 装备列表_default,
	Danyao: 丹药列表_default,
	NewDanyao: 炼丹师丹药_default,
	Daoju: 道具列表_default,
	Gongfa: 功法列表_default,
	Caoyao: 草药列表_default,
	Didian: 地点列表_default,
	Bless: 洞天福地_default,
	GuildSecrets: 宗门秘境_default,
	ForbiddenArea: 禁地列表_default,
	FairyRealm: 仙境列表_default,
	TimePlace: 限定仙府_default,
	TimeGongfa: 限定功法_default,
	TimeEquipment: 限定装备_default,
	TimeDanyao: 限定丹药_default,
	Occupation: 职业列表_default,
	experience: experience_default,
	Danfang: 炼丹配方_default,
	Tuzhi: 装备图纸_default,
	Bapin: 八品_default,
	Xingge: 星阁拍卖行列表_default,
	Tianditang: 天地堂_default,
	Changzhuxianchon: 常驻仙宠_default,
	Xianchon: 仙宠列表_default,
	Xianchonkouliang: 仙宠口粮列表_default,
	NPC: npc列表_default,
	Shop: shop列表_default,
	Qinglong: 青龙_default,
	Qilin: 麒麟_default,
	Xuanwu: 玄武朱雀白虎_default,
	Mojie: 魔界列表_default,
	ExchangeItem: 兑换列表_default,
	Shenjie: 神界列表_default,
	Jineng1: 技能列表1_default,
	Jineng2: 技能列表2_default,
	Qianghua: 强化列表_default,
	Duanzhaocailiao: 锻造材料_default,
	Duanzhaowuqi: 锻造武器_default,
	Duanzhaohuju: 锻造护具_default,
	Duanzhaobaowu: 锻造宝物_default,
	Yincang: 隐藏灵根_default,
	Zalei: 锻造杂类_default,
	Jineng: 技能列表_default,
	UpdateRecord: updateRecord_default,
	MonthMarket: MothMarket_default
};
const hasDataList = (key) => {
	return !!DATA_LIST[key];
};
/**
*
* @param key
* @returns
*/
const getDataList = async (key) => {
	const redis = getIoRedis();
	if (await redis.exists(key) > 0) try {
		const redisData = await redis.get(key);
		if (!redisData) return DATA_LIST[key];
		return JSON.parse(redisData);
	} catch (error) {
		logger.warn(`Failed to parse redis data for key ${key}: ${error}`);
		return DATA_LIST[key];
	}
	return DATA_LIST[key];
};
/**
* 写入则是直接写进 redis
*/
const setDataList = async (key, data) => {
	const redis = getIoRedis();
	try {
		await redis.set(key, JSON.stringify(data));
	} catch (error) {
		logger.error(`Failed to set redis data for key ${key}: ${error}`);
	}
};
var DataList_default = {
	player: __PATH.player_path,
	equipment: __PATH.equipment_path,
	najie: __PATH.najie_path,
	lib: __PATH.lib_path,
	association: __PATH.association,
	occupation: __PATH.occupation,
	lib_path: __PATH.lib_path,
	Timelimit: __PATH.Timelimit,
	Level: __PATH.Level,
	Occupation: __PATH.occupation,
	/**
	* list 读取优化
	*/
	talent_list: 灵根列表_default,
	monster_list: 怪物列表_default,
	commodities_list: 商品列表_default,
	Level_list: 练气境界_default,
	shitujifen: 积分商城_default,
	LevelMax_list: 炼体境界_default,
	equipment_list: 装备列表_default,
	danyao_list: 丹药列表_default,
	newdanyao_list: 炼丹师丹药_default,
	daoju_list: 道具列表_default,
	gongfa_list: 功法列表_default,
	caoyao_list: 草药列表_default,
	didian_list: 地点列表_default,
	bless_list: 洞天福地_default,
	guildSecrets_list: 宗门秘境_default,
	forbiddenarea_list: 禁地列表_default,
	Fairyrealm_list: 仙境列表_default,
	timeplace_list: 限定仙府_default,
	timegongfa_list: 限定功法_default,
	timeequipmen_list: 限定装备_default,
	timedanyao_list: 限定丹药_default,
	occupation_list: 职业列表_default,
	occupation_exp_list: experience_default,
	danfang_list: 炼丹配方_default,
	tuzhi_list: 装备图纸_default,
	npc_list: npc列表_default,
	shop_list: shop列表_default,
	bapin: 八品_default,
	xingge: 星阁拍卖行列表_default,
	tianditang: 天地堂_default,
	changzhuxianchon: 常驻仙宠_default,
	xianchon: 仙宠列表_default,
	xianchonkouliang: 仙宠口粮列表_default,
	qinlong: 青龙_default,
	qilin: 麒麟_default,
	xuanwu: 玄武朱雀白虎_default,
	mojie: 魔界列表_default,
	/**
	* 技能列表 (待处理)
	*/
	jineng1: 技能列表1_default,
	jineng2: 技能列表2_default,
	jineng: 技能列表_default
};

export { DATA_LIST, DataList_default as default, getDataList, hasDataList, setDataList };