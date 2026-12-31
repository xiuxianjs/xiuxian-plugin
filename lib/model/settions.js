import { GAME_KEY, KEY_RECORD, KEY_RECORD_TWO, KEY_WORLD_BOOS_STATUS, KEY_WORLD_BOOS_STATUS_TWO, __PATH } from "./keys.js";
import { createRequire } from "module";

// src/model/settions.ts
const 体质概率 = .2;
const 伪灵根概率 = .37;
const 真灵根概率 = .29;
const 天灵根概率 = .08;
const 圣体概率 = .01;
const filePathMap = {
	player: __PATH.player_path,
	equipment: __PATH.equipment_path,
	najie: __PATH.najie_path
};
const require = createRequire(import.meta.url);
const pkg = require("../../package.json");
const NAJIE_CATEGORIES = [
	"装备",
	"丹药",
	"道具",
	"功法",
	"草药",
	"材料",
	"仙宠",
	"仙宠口粮"
];
const 宗门灵石池上限 = [
	2e6,
	5e6,
	8e6,
	11e6,
	15e6,
	2e7,
	25e6,
	3e7
];
const 宗门人数上限 = [
	6,
	9,
	12,
	15,
	18,
	21,
	24,
	27
];

export { GAME_KEY, KEY_RECORD, KEY_RECORD_TWO, KEY_WORLD_BOOS_STATUS, KEY_WORLD_BOOS_STATUS_TWO, NAJIE_CATEGORIES, filePathMap, pkg, 伪灵根概率, 体质概率, 圣体概率, 天灵根概率, 宗门人数上限, 宗门灵石池上限, 真灵根概率 };