import { readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useMention, useSend } from "alemonjs";

// src/response/AdminSuper/AdminSuper/Knockdown/res.ts
const regular = /^(#|\/)打落凡间.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (!e.IsMaster) return;
	const [mention] = useMention(e);
	const res = await mention.findOne();
	const target = res?.data;
	if (!target || res.code !== 2e3) return;
	const qq = target.UserId;
	const player = await readPlayer(qq);
	if (!player) {
		Send(Text("对方未踏入仙途"));
		return;
	}
	player.power_place = 1;
	writePlayer(qq, player);
	Send(Text("已打落凡间！"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };