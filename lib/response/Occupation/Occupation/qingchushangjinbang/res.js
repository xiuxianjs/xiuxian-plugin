import { getRedisKey } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { redis } from "../../../../model/api.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/Occupation/Occupation/qingchushangjinbang/res.ts
const regular = /^(#|＃|\/)?清空赏金榜$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (!e.IsMaster) return false;
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	let action = await redis.get(getRedisKey("1", "shangjing"));
	action = await JSON.parse(action);
	action = null;
	Send(Text("清除完成"));
	await redis.set(getRedisKey("1", "shangjing"), JSON.stringify(action));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };