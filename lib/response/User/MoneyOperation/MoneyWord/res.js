import { convert2integer } from "../../../../model/utils/number.js";
import { existplayer, readPlayer } from "../../../../model/xiuxiandata.js";
import { addCoin } from "../../../../model/economy.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/User/MoneyOperation/MoneyWord/res.ts
const regular = /^(#|＃|\/)?交税\s*\d+$/;
function toInt(v, d = 0) {
	const n = Number(v);
	return Number.isFinite(n) ? Math.trunc(n) : d;
}
const MIN_TAX = 1;
const MAX_TAX = 0xe8d4a51000;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const raw = e.MessageText.replace(/^(#|＃|\/)?交税/, "").trim();
	if (!raw) {
		Send(Text("格式: 交税数量 (例: 交税10000)"));
		return false;
	}
	let amount = toInt(convert2integer(raw), 0);
	if (amount < MIN_TAX) {
		Send(Text(`至少交税 ${MIN_TAX}`));
		return false;
	}
	if (amount > MAX_TAX) amount = MAX_TAX;
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("存档异常"));
		return false;
	}
	const lingshi = Number(player.灵石) || 0;
	if (lingshi <= 0) {
		Send(Text("你身无分文，无需交税"));
		return false;
	}
	if (amount > lingshi) {
		Send(Text("醒醒，你没有那么多"));
		return false;
	}
	await addCoin(userId, -amount);
	Send(Text(`成功交税 ${amount} 灵石，剩余 ${lingshi - amount}`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };