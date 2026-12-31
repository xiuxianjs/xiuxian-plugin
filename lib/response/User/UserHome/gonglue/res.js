import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/User/UserHome/gonglue/res.ts
const regular = /^(#|＃|\/)?修仙攻略$/;
const res = onResponse(selects, (e) => {
	useSend(e)(Text("修仙攻略\nhttps://docs.qq.com/doc/DTHhuVnRLWlhjclhC"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };