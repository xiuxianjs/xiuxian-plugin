import { convert2integer } from "../../../../model/utils/number.js";
import "../../../../model/index.js";
import { existplayer, readNajie } from "../../../../model/xiuxiandata.js";
import { addCoin } from "../../../../model/economy.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import { foundthing } from "../../../../model/cultivation.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataList } from "../../../../model/DataList.js";
import { Text, useSend } from "alemonjs";

// src/response/User/UserHome/Sell_comodities/res.ts
const regular = /^(#|＃|\/)?出售\S+(?:\*\S+){0,2}$/;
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
	return Number.isInteger(n) && n >= 0 && n <= 6 ? n : void 0;
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const najie = await readNajie(userId);
	if (!najie) return false;
	const raw = e.MessageText.replace(/^(#|＃|\/)?出售/, "").trim();
	if (!raw) {
		Send(Text("格式：出售 物品名*(品级)*数量  例如: 出售 血气丹*10 / 出售 斩仙剑*优*1"));
		return false;
	}
	const segs = raw.split("*").map((s) => s.trim()).filter(Boolean);
	if (!segs.length) {
		Send(Text("未检测到物品名"));
		return false;
	}
	let thingName = segs[0];
	const codeNum = Number(segs[0]);
	if (Number.isInteger(codeNum)) try {
		if (codeNum > 1e3) thingName = najie.仙宠[codeNum - 1001]?.name || thingName;
		else if (codeNum > 100) thingName = najie.装备[codeNum - 101]?.name || thingName;
	} catch {
		Send(Text("代号解析失败"));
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
		const maybePinji = parsePinji(segs[1]);
		if (maybePinji !== void 0) {
			pinji = maybePinji;
			amountStr = segs[2];
		} else amountStr = segs[1];
	} else amountStr = segs[1];
	let amount = convert2integer(amountStr);
	if (!amount || amount <= 0) amount = 1;
	if ((itemClass === "装备" || itemClass === "仙宠") && amount !== 1) amount = 1;
	if (itemClass === "装备" && pinji === void 0) {
		const allEqu = (najie.装备 || []).filter((i) => i.name === thingName);
		if (!allEqu.length) {
			Send(Text(`你没有[${thingName}]`));
			return false;
		}
		pinji = toInt(allEqu.reduce((p, c) => toInt(c.pinji) > toInt(p.pinji) ? c : p).pinji, 0);
	}
	const owned = await existNajieThing(userId, thingName, itemClass, pinji);
	if (!owned || owned < amount) {
		Send(Text(`你只有[${thingName}]*${owned || 0}`));
		return false;
	}
	await addNajieThing(userId, thingName, itemClass, -amount, pinji);
	let price = toInt(thingDef["出售价"]) * amount;
	if ((await getDataList("Zalei")).find((it) => it.name === thingName.replace(/[0-9]+/g, ""))) {
		const sel = (najie.装备 || []).find((i) => i.name === thingName && toInt(i.pinji) === (pinji ?? 0));
		if (sel) price = toInt(sel.出售价) * amount;
	}
	if (price <= 0) price = 1;
	await addCoin(userId, price);
	const remain = await existNajieThing(userId, thingName, itemClass, pinji) || 0;
	Send(Text(`出售成功! 获得${price}灵石, 剩余 ${thingName}*${remain}`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };