import mw, { selects } from "../../../mw-captcha.js";
import { getAdminsetImage } from "../../../../model/image.js";
import { Image, useSend } from "alemonjs";

// src/response/ShowImeg/showData/show_adminset/res.ts
const regular = /^(#|＃|\/)?修仙设置$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (!e.IsMaster) return false;
	const img = await getAdminsetImage(e);
	if (Buffer.isBuffer(img)) Send(Image(img));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };