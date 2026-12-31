import { redis } from "../../../../model/api.js";
import mw, { selects } from "../../../mw-captcha.js";
import { KEY_RECORD_TWO, KEY_WORLD_BOOS_STATUS_TWO } from "../../../../model/keys.js";
import { Text, useSend } from "alemonjs";

// src/response/Boss/BOSS2/DeleteWorldBoss/res.ts
const regular = /^(#|＃|\/)?关闭金角大王$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (e.IsMaster) {
		await redis.del(KEY_WORLD_BOOS_STATUS_TWO);
		await redis.del(KEY_RECORD_TWO);
		Send(Text("金角大王挑战关闭！"));
	}
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };