import { existplayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/shenjie/shenren/open_shitou/res.ts
const regular = /^(#|＃|\/)?敲开闪闪发光的石头$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	if (!await existNajieThing(userId, "闪闪发光的石头", "道具")) {
		Send(Text("你没有闪闪发光的石头"));
		return false;
	}
	await addNajieThing(userId, "闪闪发光的石头", "道具", -1);
	const random = Math.random();
	let thing;
	if (random < .5) thing = "神石";
	else thing = "魔石";
	Send(Text("你打开了石头,获得了" + thing + "x2"));
	await addNajieThing(userId, thing, "道具", 2);
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };