import { existplayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import { addQinmidu, existHunyin, findQinmidu, fstaddQinmidu } from "../../../../model/qinmidu.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useMention, useSend } from "alemonjs";

// src/response/Daolv/Daolv/get_dift/res.ts
const regular = /^(#|＃|\/)?^赠予百合花篮$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const [mention] = useMention(e);
	const res = await mention.findOne();
	const target = res?.data;
	if (!target || res.code !== 2e3) return false;
	const B = target.UserId;
	const A = e.UserId;
	if (!await existplayer(A)) return false;
	if (A === B) {
		Send(Text("精神分裂?"));
		return false;
	}
	if (!await existplayer(B)) {
		Send(Text("修仙者不可对凡人出手!"));
		return false;
	}
	if (!await existNajieThing(A, "百合花篮", "道具")) {
		Send(Text("你没有[百合花篮]"));
		return false;
	}
	const pd = await findQinmidu(A, B);
	if (pd === false) await fstaddQinmidu(A, B);
	else if (pd === 0) {
		if (await existHunyin(A) !== B) {
			Send(Text("对方已有道侣"));
			return false;
		}
	}
	await addQinmidu(A, B, 60);
	await addNajieThing(A, "百合花篮", "道具", -1);
	Send(Text("你们的亲密度增加了60"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };