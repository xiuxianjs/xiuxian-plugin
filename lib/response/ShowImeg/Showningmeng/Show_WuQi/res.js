import { existplayer } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getWuqiImage } from "../../../../model/image.js";
import "../../../../model/index.js";
import { Image, useSend } from "alemonjs";

// src/response/ShowImeg/Showningmeng/Show_WuQi/res.ts
const regular = /^(#|＃|\/)?装备楼$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const img = await getWuqiImage(e);
	if (Buffer.isBuffer(img)) Send(Image(img));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };