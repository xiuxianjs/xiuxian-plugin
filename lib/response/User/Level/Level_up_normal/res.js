import { useLevelUp } from "../level.js";
import mw, { selects } from "../../../mw-captcha.js";

// src/response/User/Level/Level_up_normal/res.ts
const regular = /^(#|＃|\/)?突破$/;
const res = onResponse(selects, (e) => {
	useLevelUp(e, false);
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };