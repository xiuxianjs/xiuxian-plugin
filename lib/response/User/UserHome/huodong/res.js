import { redis } from "../../../../model/api.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing } from "../../../../model/najie.js";
import { getRedisKey } from "../../../../model/keys.js";
import { getDataList } from "../../../../model/DataList.js";
import { Text, useSend } from "alemonjs";

// src/response/User/UserHome/huodong/res.ts
const regular = /^(#|＃|\/)?活动兑换.*$/;
function toInt(v, d = 0) {
	const n = Number(v);
	return Number.isFinite(n) ? Math.trunc(n) : d;
}
function parseJson(raw) {
	if (typeof raw !== "string" || !raw) return null;
	try {
		return JSON.parse(raw);
	} catch {
		return null;
	}
}
const CATEGORY_SET = /* @__PURE__ */ new Set([
	"装备",
	"丹药",
	"道具",
	"功法",
	"草药",
	"材料",
	"仙宠",
	"仙宠口粮"
]);
function normalizeCategory(c) {
	return CATEGORY_SET.has(c) ? c : "道具";
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const codeInput = e.MessageText.replace(/^(#|＃|\/)?活动兑换/, "").trim();
	if (!codeInput) {
		Send(Text("请在指令后输入兑换码"));
		return false;
	}
	const codeObj = (await getDataList("ExchangeItem") || []).find((c) => c.name === codeInput);
	if (!codeObj) {
		Send(Text("兑换码不存在!"));
		return false;
	}
	const key = getRedisKey(userId, "duihuan");
	const usedList = parseJson(await redis.get(key)) || [];
	if (usedList.includes(codeInput)) {
		Send(Text("你已经兑换过该兑换码了"));
		return false;
	}
	usedList.push(codeInput);
	await redis.set(key, JSON.stringify(usedList));
	const msg = [];
	for (const t of codeObj.thing || []) {
		const qty = toInt(t.数量, 0);
		if (!t.name || qty <= 0) continue;
		const cate = normalizeCategory(t.class);
		await addNajieThing(userId, t.name, cate, qty);
		msg.push(`\n${t.name}x${qty}`);
	}
	if (!msg.length) {
		Send(Text("该兑换码没有有效奖励内容"));
		return false;
	}
	Send(Text("恭喜获得:" + msg.join("")));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };