import { Go } from "../../../../model/common.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/SecretPlace/SecretPlace/Xiuxianstate/res.ts
const regular = /^(#|＃|\/)?修仙状态$/;
const res = onResponse(selects, async (e) => {
	if (!await Go(e)) return;
	useSend(e)(Text("空闲中"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };