import { redis } from "../../../../model/api.js";
import { checkUserMonthCardStatus, consumeUserCurrency } from "../../../../model/currency.js";
import mw, { selects } from "../../../mw-captcha.js";
import "../../../../model/index.js";
import { Text, useMessage } from "alemonjs";

// src/response/User/MoneyOperation/Give_honbao/res.ts
const regular = /^(#|＃|\/)?发红包.*$/;
const RedEnvelopesKey = "xiuxian@1.3.0:red_envelopes:";
async function getRandomId() {
	const random = Math.floor(Math.random() * 1e7);
	if (await redis.exists(`${"xiuxian@1.3.0:red_envelopes:"}${random}`)) return getRandomId();
	return random;
}
const res = onResponse(selects, async (e) => {
	const [message] = useMessage(e);
	const [num, currency] = e.MessageText.replace(/^(#|＃|\/)?发红包/, "").trim().split(" ").map((i) => Number(i.trim()));
	if (Number.isNaN(num) || Number.isNaN(currency) || num <= 0 || currency <= 0) {
		message.send(format(Text("红包格式错误，请使用 #发红包 <数量> <金额>，如 #发红包 5 100")));
		return;
	}
	const UserCurrencyData = await checkUserMonthCardStatus(e.UserId);
	if (!UserCurrencyData) {
		message.send(format(Text("您没有仙缘币")));
		return;
	}
	if (!UserCurrencyData.has_big_month_card) {
		message.send(format(Text("您暂未开通此权益")));
		return;
	}
	if (UserCurrencyData.currency < currency * num) {
		message.send(format(Text("余额不足，发红包失败")));
		return;
	}
	const random = await getRandomId();
	await consumeUserCurrency(e.UserId, currency * num);
	await redis.set(`${RedEnvelopesKey}${random}`, JSON.stringify({
		num,
		currency,
		userId: e.UserId,
		time: Date.now()
	}));
	message.send(format(Text(`红包已发出，红包ID：${random}，请使用 #抢红包${random} 来抢红包，祝大家好运！`)));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { RedEnvelopesKey, res_default as default, regular };