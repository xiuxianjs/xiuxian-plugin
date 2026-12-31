import { keys } from "../../model/keys.js";
import "../../model/index.js";
import { existplayer } from "../../model/xiuxiandata.js";
import mw, { selects } from "../mw-captcha.js";
import { screenshot } from "../../image/index.js";
import { Image, Text, useMessage } from "alemonjs";
import { getIoRedis } from "@alemonjs/db";

// src/response/messageAtMe/res.ts
const regular = /^(#|＃|\/)?我的消息/;
const res = onResponse(selects, async (e) => {
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const redis = getIoRedis();
	const id = String(e.UserId);
	const [message] = useMessage(e);
	redis.lrange(keys.proactiveMessageLog(id), 0, 5).then(async (list) => {
		if (!list || list.length === 0) {
			message.send(format(Text("暂无消息")));
			return;
		}
		const messages = list.map((v) => {
			try {
				return JSON.parse(v);
			} catch {
				return null;
			}
		}).filter((v) => !!v).filter((v) => Array.isArray(v.message) && v.message.length > 0).sort((a, b) => b.timestamp - a.timestamp);
		if (messages.length === 0) {
			message.send(format(Text("暂无消息")));
			return;
		}
		const img = await screenshot("MessageBox", id, {
			message: messages.map((v) => {
				return {
					UserId: id,
					CreateAt: v.timestamp,
					data: v.message
				};
			}),
			UserId: id
		});
		if (!Buffer.isBuffer(img)) {
			message.send(format(Text("消息渲染失败")));
			return;
		}
		message.send(format(Image(img)));
	});
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };