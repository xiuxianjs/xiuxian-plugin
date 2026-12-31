import { getConfig as getConfig$1 } from "../../../model/Config.js";
import { redis } from "../../../model/api.js";
import "../../../model/index.js";
import { notUndAndNull } from "../../../model/common.js";
import { readPlayer } from "../../../model/xiuxiandata.js";
import mw, { selects } from "../../mw-captcha.js";
import { getAuctionKeyManager } from "../../../model/auction.js";
import { Text, useSend } from "alemonjs";

// src/response/Auction/offer_priceXINGGE/res.ts
const regular = /^(#|＃|\/)?星阁出价.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return false;
	const auctionKeyManager = getAuctionKeyManager();
	if (!await auctionKeyManager.isGroupAuctionEnabled(String(e.ChannelId))) {
		Send(Text("本群未开启星阁拍卖"));
		return false;
	}
	const auctionTaskKey = await auctionKeyManager.getAuctionOfficialTaskKey();
	const auction = await redis.get(auctionTaskKey);
	const cfg = await getConfig$1("xiuxian", "xiuxian");
	if (!notUndAndNull(auction)) {
		const { openHour, closeHour } = cfg.Auction;
		Send(Text(`不在拍卖时间，开启时间为每天${openHour}时~${closeHour}时`));
		return false;
	}
	const auctionData = JSON.parse(auction);
	const lastPrice = auctionData.lastPrice;
	const reg = e.MessageText.replace(/^(#|＃|\/)?星阁出价/, "");
	if (auctionData.last_offer_player === userId) {
		Send(Text("不能自己给自己抬价哦!"));
		return false;
	}
	let newPrice = Number(reg);
	if (!newPrice) newPrice = Math.floor(Math.ceil(lastPrice * 1.1));
	else if (newPrice < Math.ceil(lastPrice * 1.1)) {
		Send(Text(`最新价格为${lastPrice}，每次加价不少于10 %！`));
		return false;
	}
	if (player.灵石 < newPrice) {
		Send(Text("没这么多钱也想浑水摸鱼?"));
		return false;
	}
	const groupListKey = await auctionKeyManager.getAuctionGroupListKey();
	auctionData.groupList = await redis.smembers(groupListKey);
	const msg = `${player.名号}叫价${newPrice} `;
	Send(Text(msg));
	auctionData.lastPrice = newPrice;
	auctionData.last_offer_player = userId;
	auctionData.last_offer_price = Date.now();
	await redis.set(auctionTaskKey, JSON.stringify(auctionData));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };