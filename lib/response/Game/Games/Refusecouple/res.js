import { redis } from "../../../../model/api.js";
import "../../../../model/index.js";
import { existplayer, readPlayer } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getRedisKey } from "../../../../model/keys.js";
import { Text, useSend } from "alemonjs";

// src/response/Game/Games/Refusecouple/res.ts
const regular = /^(#|＃|\/)?拒绝双修$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("玩家数据读取失败"));
		return false;
	}
	redis.set(getRedisKey(userId, "couple"), 1);
	Send(Text(`${player.名号}开启了拒绝模式`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };