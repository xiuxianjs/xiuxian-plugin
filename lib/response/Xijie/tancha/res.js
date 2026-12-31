import { getString, userKey } from "../../../model/utils/redisHelper.js";
import { formatRemaining, isActionRunning, readAction, remainingMs } from "../../../model/actionHelper.js";
import "../../../model/index.js";
import mw, { selects } from "../../mw-captcha.js";
import { existplayer, readPlayer } from "../../../model/xiuxiandata.js";
import { addCoin } from "../../../model/economy.js";
import { existshop, readShop, writeShop } from "../../../model/shop.js";
import { screenshot } from "../../../image/index.js";
import { getDataList } from "../../../model/DataList.js";
import { Image, Text, useSend } from "alemonjs";

// src/response/Xijie/tancha/res.ts
const regular = /^(#|＃|\/)?探查.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	if (await getString(userKey(userId, "game_action")) === "1") {
		Send(Text("修仙：游戏进行中..."));
		return false;
	}
	const action = await readAction(userId);
	if (isActionRunning(action)) {
		Send(Text(`正在${action.action}中,剩余时间:${formatRemaining(remainingMs(action))}`));
		return false;
	}
	let didian = e.MessageText.replace(/^(#|＃|\/)?探查/, "");
	didian = didian.trim();
	let shop;
	try {
		shop = await readShop();
	} catch {
		const converted = (await getDataList("Shop")).map((item) => ({
			name: item.name,
			one: item.one || [],
			...item
		}));
		await writeShop(converted);
		shop = await readShop();
	}
	let i = 0;
	for (; i < shop.length; i++) if (shop[i].name === didian) break;
	if (i === shop.length) return false;
	const player = await readPlayer(userId);
	const Price = shop[i].price * .3;
	if (player.灵石 < Price) {
		Send(Text("你需要更多的灵石去打探消息"));
		return false;
	}
	await addCoin(userId, -Price);
	const thing = await existshop(didian);
	let level = shop[i].Grade;
	let state = shop[i].state;
	switch (level) {
		case 1:
			level = "松懈";
			break;
		case 2:
			level = "戒备";
			break;
		case 3: level = "恐慌";
	}
	switch (state) {
		case 0:
			state = "营业";
			break;
		case 1: state = "打烊";
	}
	const didian_data = {
		name: shop[i].name,
		level,
		state,
		thing
	};
	const img = await screenshot("shop", e.UserId, didian_data);
	if (Buffer.isBuffer(img)) Send(Image(img));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };