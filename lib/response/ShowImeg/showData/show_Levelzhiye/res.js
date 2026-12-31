import { existplayer } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getStatezhiyeImage } from "../../../../model/image.js";
import "../../../../model/index.js";
import { Image, useSend } from "alemonjs";

// src/response/ShowImeg/showData/show_Levelzhiye/res.ts
const regular = /^(#|＃|\/)?职业等级$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const img = await getStatezhiyeImage(e, null);
	if (Buffer.isBuffer(img)) Send(Image(img));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };