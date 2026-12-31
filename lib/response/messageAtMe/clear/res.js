import { keys } from "../../../model/keys.js";
import { existplayer } from "../../../model/xiuxiandata.js";
import "../../../model/index.js";
import mw, { selects } from "../../mw-captcha.js";
import { Text, useMessage } from "alemonjs";
import { getIoRedis } from "@alemonjs/db";

// src/response/messageAtMe/clear/res.ts
const regular = /^(#|＃|\/)?清理消息/;
const res = onResponse(selects, async (e) => {
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const [message] = useMessage(e);
	if (!message) return;
	const redis = getIoRedis();
	const id = String(e.UserId);
	redis.del(keys.proactiveMessageLog(id));
	message.send(format(Text("消息记录已清理")));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };