import { getConfig as getConfig$1 } from "../../../model/Config.js";
import { redis } from "../../../model/api.js";
import "../../../model/index.js";
import { readPlayer } from "../../../model/xiuxiandata.js";
import { openAU } from "../../../model/trade.js";
import mw from "../../mw-captcha.js";
import { getAuctionKeyManager } from "../../../model/auction.js";
import { Text, useSend } from "alemonjs";

// src/response/Auction/openAction/res.ts
const selects = onSelects(["message.create"]);
const regular = /^(#|＃|\/)?开启星阁体系$/;
function isExchangeRecord(v) {
	return !!v && typeof v === "object" && "thing" in v && "start_price" in v;
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (!e.IsMaster) {
		Send(Text("只有主人可以开启"));
		return false;
	}
	const auctionKeyManager = getAuctionKeyManager();
	const channelId = String(e.ChannelId);
	if (await auctionKeyManager.isGroupAuctionEnabled(channelId)) {
		Send(Text("星阁拍卖行已经开啦"));
		return false;
	}
	const groupListKey = await auctionKeyManager.getAuctionGroupListKey();
	if ((await redis.smembers(groupListKey)).length > 0) {
		await auctionKeyManager.enableGroupAuction(channelId);
		Send(Text("星阁已开启，已将本群添加至星阁体系"));
		return false;
	}
	const cfg = await getConfig$1("xiuxian", "xiuxian");
	const openHour = typeof cfg.openHour === "number" ? cfg.openHour : 20;
	const closeHour = typeof cfg.closeHour === "number" ? cfg.closeHour : 22;
	const now = /* @__PURE__ */ new Date();
	const midnight = new Date(now).setHours(0, 0, 0, 0);
	const openTime = midnight + openHour * 3600 * 1e3;
	const closeTime = midnight + closeHour * 3600 * 1e3;
	const nowTs = now.getTime();
	if (nowTs > openTime && nowTs < closeTime) try {
		const auction = await openAU();
		if (!isExchangeRecord(auction)) throw new Error("拍卖数据结构异常");
		let msg = `___[星阁]___\n目前正在拍卖【${auction.thing.name}】\n`;
		if (auction.last_offer_player === 0) msg += "暂无人出价";
		else {
			const player = await readPlayer(String(auction.last_offer_player));
			if (player) msg += `最高出价是${player.名号}叫出的${auction.lastPrice}`;
		}
		Send(Text(msg));
	} catch (err) {
		Send(Text("开启拍卖失败: " + err.message));
		return false;
	}
	else Send(Text("当前不在星阁开启时间，将直接初始化空白场次"));
	redis.del(groupListKey);
	await auctionKeyManager.enableGroupAuction(channelId);
	Send(Text("星阁体系在本群开启！"));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular, selects };