import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { existplayer, writeNajie } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import { Text, useSend } from "alemonjs";

// src/response/User/UserSellAll/all_unlocked/res.ts
const regular = /^(#|＃|\/)?一键解锁(.*)$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const najie = await getDataJSONParseByKey(keys.najie(userId));
	if (!najie) return;
	let wupin = [
		"装备",
		"丹药",
		"道具",
		"功法",
		"草药",
		"材料",
		"仙宠",
		"仙宠口粮"
	];
	const wupin1 = [];
	if (e.MessageText !== "#一键解锁") {
		let thing = e.MessageText.replace(/^(#|＃|\/)?一键解锁/, "");
		for (const i of wupin) if (thing === i) {
			wupin1.push(i);
			thing = thing.replace(i, "");
		}
		if (thing.length === 0) wupin = wupin1;
		else return false;
	}
	for (const i of wupin) {
		const list = najie[i];
		if (!Array.isArray(list)) continue;
		for (const l of najie[i]) l.islockd = 0;
	}
	await writeNajie(userId, najie);
	Send(Text("一键解锁完成"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };