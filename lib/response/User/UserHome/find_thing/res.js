import { getDataList } from "../../../../model/DataList.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import { foundthing } from "../../../../model/cultivation.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/User/UserHome/find_thing/res.ts
const regular = /^(#|＃|\/)?哪里有(.*)$/;
const AREA_COLLECTION_KEYS = [
	"GuildSecrets",
	"ForbiddenArea",
	"FairyRealm",
	"TimePlace",
	"Didian",
	"Shenjie",
	"Mojie",
	"Xingge",
	"Shop"
];
const ITEM_LEVEL_KEYS = [
	"one",
	"two",
	"three"
];
function normalizeName(raw) {
	return raw.trim();
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const thingName = normalizeName(e.MessageText.replace(/^(#|＃|\/)?哪里有/, ""));
	if (!thingName) {
		Send(Text("请输入要查找的物品名称"));
		return false;
	}
	if (!await foundthing(thingName)) {
		Send(Text(`你在瞎说啥呢?哪来的【${thingName}】?`));
		return false;
	}
	const paperCount = await existNajieThing(userId, "寻物纸", "道具");
	if (!paperCount || paperCount <= 0) {
		Send(Text("查找物品需要【寻物纸】"));
		return false;
	}
	const foundPlaces = [];
	const seen = /* @__PURE__ */ new Set();
	for (const key of AREA_COLLECTION_KEYS) {
		const collection = await getDataList(key);
		if (!Array.isArray(collection)) continue;
		for (const areaRaw of collection) {
			const area = areaRaw;
			if (!area || typeof area !== "object") continue;
			const areaName = area.name || "未知地点";
			let matched = false;
			for (const levelKey of ITEM_LEVEL_KEYS) {
				const list = area[levelKey];
				if (!Array.isArray(list) || list.length === 0) continue;
				if (list.some((it) => it && typeof it === "object" && it.name === thingName)) {
					matched = true;
					break;
				}
			}
			if (matched && !seen.has(areaName)) {
				seen.add(areaName);
				foundPlaces.push(areaName);
			}
		}
	}
	await addNajieThing(userId, "寻物纸", "道具", -1);
	if (foundPlaces.length === 0) {
		Send(Text("天地没有回应......(已消耗1张寻物纸)"));
		return false;
	}
	const resultMsg = `【${thingName}】可能出现在:\n` + foundPlaces.map((n) => `- ${n}`).join("\n") + "\n(已消耗1张寻物纸)";
	Send(Text(resultMsg));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };