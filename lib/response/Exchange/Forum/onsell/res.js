import { convert2integer } from "../../../../model/utils/number.js";
import { existplayer, readPlayer } from "../../../../model/xiuxiandata.js";
import { addCoin } from "../../../../model/economy.js";
import { foundthing } from "../../../../model/cultivation.js";
import { readForum, writeForum } from "../../../../model/trade.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/Exchange/Forum/onsell/res.ts
const regular = /^(#|＃|\/)?发布.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const code = e.MessageText.replace(/^(#|＃|\/)?发布/, "").split("*");
	const thingName = code[0];
	const value = code[1];
	const amount = code[2];
	const thingExist = await foundthing(thingName);
	if (!thingExist) {
		Send(Text(`这方世界没有[${thingName}]`));
		return false;
	}
	if (thingExist.class === "装备" || thingExist.class === "仙宠") {
		Send(Text("暂不支持该类型物品交易"));
		return false;
	}
	const thingValue = convert2integer(value);
	const thingCount = convert2integer(amount);
	const Forum = await readForum();
	const isMeLength = Forum.filter((item) => item.qq === userId)?.length || 0;
	if (isMeLength >= 3) {
		Send(Text(`你已发布了${isMeLength}个物品，请先处理`));
		return false;
	}
	const whole = Math.trunc(thingValue * thingCount);
	if (whole < 1e5) {
		Send(Text("物品总价低于10w灵石的，聚宝堂将不受理"));
		return;
	}
	const calculateTax = (totalPrice) => {
		const million = 1e6;
		const baseTaxRate = .03;
		if (totalPrice < million) return Math.floor(totalPrice * baseTaxRate);
		const taxRate = baseTaxRate * Math.ceil(totalPrice / million);
		const max = .15;
		if (taxRate > max) return Math.floor(totalPrice * max);
		if (Math.floor(totalPrice * taxRate) < 1e5) return 1e5;
		return Math.floor(totalPrice * taxRate);
	};
	const off = calculateTax(whole);
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("玩家数据异常"));
		return false;
	}
	const needPrice = off + whole;
	if (player.灵石 < needPrice) {
		Send(Text(`灵石不足,需要${needPrice}(+${off})灵石`));
		return false;
	}
	await addCoin(userId, -needPrice);
	const generateUniqueId = () => {
		return `${Date.now() % 1e4}${Math.floor(Math.random() * 90) + 10}`;
	};
	const wupin = {
		id: generateUniqueId(),
		qq: userId,
		name: thingName,
		price: thingValue,
		class: thingExist.class,
		aconut: thingCount,
		whole,
		now_time: Date.now()
	};
	Forum.push(wupin);
	await writeForum(Forum);
	Send(Text(`你已发布[${thingName}]*${thingCount}，单价${thingValue}灵石，总价${whole}灵石，交纳${off}灵石，编号:${wupin.id}`));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };