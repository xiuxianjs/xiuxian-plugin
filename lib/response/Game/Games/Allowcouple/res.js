import { redis } from "../../../../model/api.js";
import "../../../../model/index.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getRedisKey } from "../../../../model/keys.js";
import { Text, useSend } from "alemonjs";

// src/response/Game/Games/Allowcouple/res.ts
const regular = /^(#|＃|\/)?允许双修$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return false;
	redis.set(getRedisKey(userId, "couple"), 0);
	Send(Text(`${player.名号}开启了允许模式`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };