import { goWeizhi } from "../../../../model/image.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import "../../../../model/index.js";
import { getDataList } from "../../../../model/DataList.js";

// src/response/SecretPlace/SecretPlace/Fairyrealm/res.ts
const regular = /^(#|＃|\/)?仙境$/;
const res = onResponse(selects, async (e) => {
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const list = await getDataList("FairyRealm") || [];
	if (!Array.isArray(list) || list.length === 0) return false;
	await goWeizhi(e, list);
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };