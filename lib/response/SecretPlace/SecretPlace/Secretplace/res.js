import { goWeizhi } from "../../../../model/image.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import "../../../../model/index.js";
import { getDataList } from "../../../../model/DataList.js";

// src/response/SecretPlace/SecretPlace/Secretplace/res.ts
const regular = /^(#|＃|\/)?秘境$/;
const res = onResponse(selects, async (e) => {
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const didian = await getDataList("Didian");
	if (!Array.isArray(didian) || didian.length === 0) return false;
	await goWeizhi(e, didian);
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };