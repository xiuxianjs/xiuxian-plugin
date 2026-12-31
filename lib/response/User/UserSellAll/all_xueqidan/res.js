import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { addExp2 } from "../../../../model/economy.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import { Text, useSend } from "alemonjs";

// src/response/User/UserSellAll/all_xueqidan/res.ts
const regular = /^(#|＃|\/)?一键服用血气丹$/;
function num(v, d = 0) {
	const n = Number(v);
	return Number.isFinite(n) ? n : d;
}
function normalizeCategory(v) {
	return String(v);
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const najie = await getDataJSONParseByKey(keys.najie(userId));
	if (!najie) return;
	const pills = Array.isArray(najie?.丹药) ? najie.丹药 : [];
	if (!pills.length) {
		Send(Text("纳戒内没有丹药"));
		return false;
	}
	let totalGain = 0;
	for (const pill of pills) {
		if (pill?.type !== "血气") continue;
		const category = normalizeCategory(pill.class);
		const qty = num(await existNajieThing(userId, pill.name, category), 0);
		if (qty <= 0) continue;
		const gain = num(pill.xueqi, 0) * qty;
		if (gain > 0) {
			await addNajieThing(userId, pill.name, category, -qty);
			totalGain += gain;
		}
	}
	if (totalGain <= 0) {
		Send(Text("没有可服用的血气丹"));
		return false;
	}
	await addExp2(userId, totalGain);
	Send(Text(`服用成功，血气增加${totalGain}`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };