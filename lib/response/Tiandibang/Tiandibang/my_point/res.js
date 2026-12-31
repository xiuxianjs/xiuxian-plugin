import "../../../../model/index.js";
import { readTiandibang } from "../../../../model/tian.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import { screenshot } from "../../../../image/index.js";
import { Image, Text, useSend } from "alemonjs";

// src/response/Tiandibang/Tiandibang/my_point/res.ts
const regular = /^(#|＃|\/)?天地榜$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const tiandibang = await readTiandibang();
	if (tiandibang.findIndex((p) => p.qq === userId) === -1) {
		Send(Text("请先报名!"));
		return false;
	}
	const image = await screenshot("immortal_genius", userId, {
		allplayer: tiandibang.sort((a, b) => b.积分 - a.积分).slice(0, 10).map((item) => {
			return {
				power: item.积分,
				qq: item.qq,
				name: item.name
			};
		}),
		title: "天地榜(每日免费三次)",
		label: "积分"
	});
	if (Buffer.isBuffer(image)) {
		Send(Image(image));
		return;
	}
	Send(Text("图片生产失败"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };