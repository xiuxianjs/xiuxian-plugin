import mw, { selects } from "../../mw-captcha.js";
import { closeAuctionKeys } from "../../../model/Config.js";
import { Text, useSend } from "alemonjs";

// src/response/Auction/offAction/res.ts
const regular = /^(#|＃|\/)?关闭星阁体系$/;
const res = onResponse(selects, (e) => {
	const Send = useSend(e);
	if (!e.IsMaster) {
		Send(Text("只有主人可以关闭"));
		return;
	}
	closeAuctionKeys();
	Send(Text("星阁体系已关闭！"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };