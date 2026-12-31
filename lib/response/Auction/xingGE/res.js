import { getDataJSONParseByKey } from "../../../model/DataControl.js";
import "../../../model/index.js";
import { existplayer, readPlayer } from "../../../model/xiuxiandata.js";
import mw, { selects } from "../../mw-captcha.js";
import { getAuctionKeyManager } from "../../../model/auction.js";
import { Text, useSend } from "alemonjs";

// src/response/Auction/xingGE/res.ts
const regular = /^(#|＃|\/)?星阁拍卖行$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const auctionTaskKey = await getAuctionKeyManager().getAuctionOfficialTaskKey();
	const auction = await getDataJSONParseByKey(auctionTaskKey);
	if (!auction) {
		Send(Text("目前没有拍卖正在进行"));
		return false;
	}
	let msg = `___[星阁]___\n目前正在拍卖【${auction.thing.name}】\n`;
	if (auction.last_offer_player === 0) msg += "暂无人出价";
	else {
		const player = await readPlayer(auction.last_offer_player);
		if (player) msg += `最高出价是${player.名号}叫出的${auction.lastPrice}`;
	}
	Send(Text(msg));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };