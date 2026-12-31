import { readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import { addCoin } from "../../../../model/economy.js";
import { addNajieThing } from "../../../../model/najie.js";
import { isUserMonthCard } from "../../../../model/currency.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useMessage } from "alemonjs";

// src/response/User/UserStart/newbie/res.ts
const regular = /^(#|＃|\/)?新手礼包$/;
const res = onResponse(selects, async (e) => {
	const [message] = useMessage(e);
	const user = await readPlayer(e.UserId);
	if (!user) {
		await message.send(format(Text("请先创建角色")));
		return;
	}
	if (user.newbie === 1) {
		await message.send(format(Text("新手礼包已领取！")));
		return;
	}
	user.newbie = 1;
	await addCoin(e.UserId, 5e4);
	const list = [
		{
			name: "五阶玄元丹",
			class: "丹药",
			account: 1
		},
		{
			name: "五阶淬体丹",
			class: "丹药",
			account: 1
		},
		{
			name: "性转丹",
			class: "丹药",
			account: 1
		},
		{
			name: "寒龙刀",
			class: "装备",
			account: 1
		},
		{
			name: "昊天印",
			class: "装备",
			account: 1
		},
		{
			name: "金光天甲",
			class: "装备",
			account: 1
		},
		{
			name: "更名卡",
			class: "道具",
			account: 1
		}
	];
	const isMonth = await isUserMonthCard(e.UserId);
	for (const thing of list) await addNajieThing(e.UserId, thing.name, thing.class, isMonth ? thing.account * 2 : thing.account);
	await writePlayer(e.UserId, user);
	const msg = list.map((thing) => {
		return `${thing.name}*${isMonth ? thing.account * 2 : thing.account}`;
	});
	await message.send(format(Text("新手礼包领取成功！获得: " + msg.join("\n"))));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };