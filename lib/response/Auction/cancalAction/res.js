import mw from "../../mw-captcha.js";
import { getAuctionKeyManager } from "../../../model/auction.js";
import { Text, useSend } from "alemonjs";

// src/response/Auction/cancalAction/res.ts
const selects = onSelects(["message.create"]);
const regular = /^(#|＃|\/)?取消星阁体系$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (!e.IsMaster) {
		Send(Text("只有主人可以取消"));
		return false;
	}
	const auctionKeyManager = getAuctionKeyManager();
	const groupId = String(e.ChannelId);
	if (!await auctionKeyManager.isGroupAuctionEnabled(groupId)) {
		Send(Text("本群未开启星阁拍卖"));
		return false;
	}
	await auctionKeyManager.disableGroupAuction(groupId);
	Send(Text("星阁体系在本群取消了"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular, selects };