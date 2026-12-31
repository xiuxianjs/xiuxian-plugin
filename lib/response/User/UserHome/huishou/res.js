import { existplayer, readNajie } from "../../../../model/xiuxiandata.js";
import { addCoin } from "../../../../model/economy.js";
import { addNajieThing } from "../../../../model/najie.js";
import { foundthing } from "../../../../model/cultivation.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/User/UserHome/huishou/res.ts
const regular = /^(#|＃|\/)?回收.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const thingName = e.MessageText.replace(/^(#|＃|\/)?回收/, "").trim();
	if (await foundthing(thingName)) {
		Send(Text(`${thingName}可以使用,不需要回收`));
		return false;
	}
	let lingshi = 0;
	const najie = await readNajie(userId);
	if (!najie) return false;
	for (const cate of [
		"装备",
		"丹药",
		"道具",
		"功法",
		"草药",
		"材料",
		"仙宠",
		"仙宠口粮"
	]) {
		const list = najie[cate];
		if (!Array.isArray(list)) continue;
		const thing = list.find((item) => item.name === thingName);
		if (!thing) continue;
		const sell = typeof thing.出售价 === "number" ? thing.出售价 : 0;
		const num = typeof thing.数量 === "number" ? thing.数量 : 0;
		const cls = thing.class || cate;
		if (cls === "材料" || cls === "草药") lingshi += sell * num;
		else lingshi += sell * 2 * num;
		if (num !== 0) await addNajieThing(userId, thing.name, cls, -num, thing.pinji);
	}
	await addCoin(userId, lingshi);
	Send(Text(`回收成功,获得${lingshi}灵石`));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };