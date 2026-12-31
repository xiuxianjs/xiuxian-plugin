import mw, { selects } from "../../../mw-captcha.js";
import { reSetTiandibang } from "../../../../model/Tiandibang.js";
import { Text, useSend } from "alemonjs";

// src/response/AdminSuper/admin/tiandibang/res.ts
const regular = /^(#|＃|\/)?重置天地榜/;
const res = onResponse(selects, (e) => {
	const Send = useSend(e);
	if (!e.IsMaster) return;
	reSetTiandibang();
	Send(Text("重置天地榜成功"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };