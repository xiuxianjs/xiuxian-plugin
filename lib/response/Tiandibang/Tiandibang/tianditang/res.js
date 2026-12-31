import "../../../../model/index.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { getTianditangImage, readTiandibang } from "../../../../model/tian.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Image, Text, useSend } from "alemonjs";

// src/response/Tiandibang/Tiandibang/tianditang/res.ts
const regular = /^(#|＃|\/)?天地堂/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const tiandibang = await readTiandibang();
	const userIndex = tiandibang.findIndex((p) => p.qq === userId);
	if (userIndex === -1) {
		Send(Text("请先报名!"));
		return false;
	}
	const img = await getTianditangImage(e, tiandibang[userIndex].积分);
	if (Buffer.isBuffer(img)) {
		Send(Image(img));
		return;
	}
	Send(Text("图片生成失败"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };