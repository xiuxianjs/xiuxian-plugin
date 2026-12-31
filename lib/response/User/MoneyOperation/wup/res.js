import { existplayer } from "../../../../model/xiuxiandata.js";
import { addCoin, addExp, addExp2 } from "../../../../model/economy.js";
import { addNajieThing } from "../../../../model/najie.js";
import { foundthing } from "../../../../model/cultivation.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useMention, useSend } from "alemonjs";

// src/response/User/MoneyOperation/wup/res.ts
const regular = /^(#|＃|\/)?发\S+(?:\*\S+){1,2}$/;
function toInt(v, def = 0) {
	const n = Number(v);
	return Number.isFinite(n) ? Math.floor(n) : def;
}
const PINJI_MAP = {
	劣: 0,
	普: 1,
	优: 2,
	精: 3,
	极: 4,
	绝: 5,
	顶: 6
};
function parsePinji(raw) {
	if (!raw) return;
	if (raw in PINJI_MAP) return PINJI_MAP[raw];
	const n = Number(raw);
	if (Number.isInteger(n) && n >= 0 && n <= 6) return n;
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (!e.IsMaster) return false;
	let targetQQ;
	try {
		const [mention] = useMention(e);
		const res = await mention.findOne();
		const target = res?.data;
		if (!target || res.code !== 2e3) return false;
		if (target) targetQQ = target.UserId;
	} catch {}
	if (!targetQQ) return false;
	if (!await existplayer(targetQQ)) {
		Send(Text("对方无踏入仙途"));
		return false;
	}
	const parts = e.MessageText.replace(/^(#|＃|\/)?发/, "").split("*").map((s) => s.trim()).filter(Boolean);
	if (parts.length < 2) {
		Send(Text("格式错误，应为: 发 资源名*数量 或 发 装备名*品级*数量"));
		return false;
	}
	const thingName = parts[0];
	if (thingName === "灵石" || thingName === "修为" || thingName === "血气") {
		const amount = toInt(parts[1], 1);
		if (amount <= 0) {
			Send(Text("数量需为正整数"));
			return false;
		}
		if (thingName === "灵石") await addCoin(targetQQ, amount);
		else if (thingName === "修为") await addExp(targetQQ, amount);
		else await addExp2(targetQQ, amount);
		Send(Text(`发放成功: ${thingName} x ${amount}`));
		return false;
	}
	const thingDef = await foundthing(thingName);
	if (!thingDef) {
		Send(Text(`这方世界没有[${thingName}]`));
		return false;
	}
	const itemClass = String(thingDef.class || "道具");
	let pinji;
	let amountStr;
	if (itemClass === "装备") {
		const maybePinji = parsePinji(parts[1]);
		if (maybePinji !== void 0) {
			pinji = maybePinji;
			amountStr = parts[2];
		} else amountStr = parts[1];
	} else amountStr = parts[1];
	const amount = toInt(amountStr, 1);
	if (amount <= 0) {
		Send(Text("数量需为正整数"));
		return false;
	}
	await addNajieThing(targetQQ, thingName, itemClass, amount, pinji);
	Send(Text(`发放成功, 增加${thingName} x ${amount}${pinji !== void 0 ? ` (品级:${pinji})` : ""}`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };