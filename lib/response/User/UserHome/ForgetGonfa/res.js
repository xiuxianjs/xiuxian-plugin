import { readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import { playerEfficiency } from "../../../../model/xiuxian_m.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useMessage, useSubscribe } from "alemonjs";

// src/response/User/UserHome/ForgetGonfa/res.ts
const regular = /^(#|＃|\/)?忘掉/;
const res = onResponse(selects, async (e) => {
	const userId = e.UserId;
	const [message] = useMessage(e);
	const player = await readPlayer(userId);
	if (!player) return;
	const goodsName = e.MessageText.replace(/^(#|＃|\/)?忘掉/, "").trim();
	if (!goodsName) return;
	if (!/^[\u4e00-\u9fa5_a-zA-Z0-9]+$/.test(goodsName)) {
		message.send(format(Text("非法功法名")));
		return;
	}
	if (!player.学习的功法.find((item) => item === goodsName)) {
		message.send(format(Text("你还没有学过该功法")));
		return false;
	}
	message.send(format(Text(`你确定要忘掉${goodsName}吗？\n忘掉后的功法将彻底丢失，回复“确认”以继续，回复任意字以取消`)));
	const [subscribe] = useSubscribe(e, selects);
	let timeout = null;
	const sub = subscribe.mount(async (event) => {
		if (timeout) clearTimeout(timeout);
		const userId = event.UserId;
		const [message] = useMessage(event);
		if (/^(#|＃|\/)?确认/.test(event.MessageText)) {
			const player = await readPlayer(userId);
			if (!player) return;
			if (!player.学习的功法.find((item) => item === goodsName)) {
				message.send(format(Text("你还没有学过该功法")));
				return false;
			}
			player.学习的功法 = player.学习的功法.filter((item) => item !== goodsName);
			await writePlayer(userId, player);
			playerEfficiency(userId);
			message.send(format(Text(`你忘掉了${goodsName}`)));
		} else message.send(format(Text("已取消操作")));
	}, ["UserId"]);
	timeout = setTimeout(() => {
		try {
			subscribe.cancel(sub);
			message.send(format(Text("已取消操作")));
		} catch (e) {
			logger.error("取消订阅失败", e);
		}
	}, 6e4);
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };