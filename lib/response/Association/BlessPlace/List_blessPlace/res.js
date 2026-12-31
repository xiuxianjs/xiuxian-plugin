import { __PATH, keys, keysByPath } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { getDataList } from "../../../../model/DataList.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import { screenshot } from "../../../../image/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { isKeys } from "../../../../model/utils/isKeys.js";
import { Image, Text, useSend } from "alemonjs";

// src/response/Association/BlessPlace/List_blessPlace/res.ts
const regular = /^(#|＃|\/)?洞天福地列表$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const blessRaw = await getDataList("Bless");
	const blessList = Array.isArray(blessRaw) ? blessRaw.filter((item) => isKeys(item, [
		"name",
		"level",
		"efficiency"
	])) : [];
	if (!blessList.length) {
		Send(Text("暂无洞天福地配置"));
		return false;
	}
	const guildNames = await keysByPath(__PATH.association);
	const assListRaw = (await Promise.all(guildNames.map((n) => getDataJSONParseByKey(keys.association(n))))).filter(Boolean);
	const locationMap = /* @__PURE__ */ new Map();
	for (let idx = 0; idx < assListRaw.length; idx++) {
		const a = assListRaw[idx];
		if (!a || !isKeys(a, [
			"power",
			"宗门名称",
			"宗门驻地"
		])) continue;
		const assData = a;
		if (assData.宗门驻地 !== null && !locationMap.has(assData.宗门驻地)) locationMap.set(assData.宗门驻地, assData.宗门名称);
	}
	const rows = blessList.map((b) => ({
		name: b.name,
		level: b.level,
		efficiency: b.efficiency * 100,
		ass: locationMap.get(b.name) ?? "无"
	}));
	try {
		const image = await screenshot("BlessPlace", e.UserId, { didian_list: rows });
		if (Buffer.isBuffer(image)) {
			Send(Image(image));
			return false;
		}
		Send(Text("生成洞天福地列表时出错"));
	} catch (_err) {
		Send(Text("生成洞天福地列表时出错"));
	}
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };