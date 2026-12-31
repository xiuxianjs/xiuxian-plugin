import { getConfig as getConfig$1 } from "../../../../model/Config.js";
import mw, { selects } from "../../../mw-captcha.js";
import "../../../../model/index.js";
import { screenshot } from "../../../../image/index.js";
import { Image, useSend } from "alemonjs";

// src/response/Help/BotHelp/adminsuper/res.ts
const regular = /^(#|＃|\/)?修仙管理(\d+)?$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const helpData = await getConfig$1("help", "set");
	if (!Array.isArray(helpData)) return;
	const page = e.MessageText.match(/(\d+)/)?.[1] ? parseInt(e.MessageText.match(/(\d+)/)?.[1] || "1") : 1;
	const pageSize = 2;
	const total = Math.ceil(helpData.length / pageSize);
	const data = helpData.slice((page - 1) * pageSize, page * pageSize);
	const img = await screenshot("help", `set-${page}`, {
		helpData: data,
		page,
		pageSize,
		total
	}, true);
	if (Buffer.isBuffer(img)) Send(Image(img));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };