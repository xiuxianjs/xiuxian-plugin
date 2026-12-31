import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { addCoin } from "../../../../model/economy.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import { Text, useSend } from "alemonjs";

// src/response/User/MoneyOperation/openwallet/res.ts
const regular = /^(#|＃|\/)?打开钱包$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await getDataJSONParseByKey(keys.player(userId));
	if (!player) return;
	const thingName = "水脚脚的钱包";
	if (!await existNajieThing(userId, thingName, "装备", 0)) {
		Send(Text(`你没有[${thingName}]这样的装备`));
		return false;
	}
	await addNajieThing(userId, thingName, "装备", -1, 0);
	const x = .4;
	const random1 = Math.random();
	const y = .3;
	const random2 = Math.random();
	const z = .2;
	const random3 = Math.random();
	const p = .1;
	const random4 = Math.random();
	let m = "";
	let lingshi = 0;
	if (random1 < x) {
		if (random2 < y) {
			if (random3 < z) {
				if (random4 < p) {
					lingshi = 2e6;
					m = player.名号 + "打开了[水脚脚的钱包]金光一现！" + lingshi + "颗灵石！";
				} else {
					lingshi = 1e6;
					m = player.名号 + "打开了[水脚脚的钱包]金光一现!" + lingshi + "颗灵石！";
				}
			} else {
				lingshi = 4e5;
				m = player.名号 + "打开了[水脚脚的钱包]你很开心的得到了" + lingshi + "颗灵石！";
			}
		} else {
			lingshi = 18e4;
			m = player.名号 + "打开了[水脚脚的钱包]你很开心的得到了" + lingshi + "颗灵石！";
		}
	} else {
		lingshi = 1e5;
		m = player.名号 + "打开了[水脚脚的钱包]你很开心的得到了" + lingshi + "颗灵石！";
	}
	await addCoin(userId, lingshi);
	Send(Text(m));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };