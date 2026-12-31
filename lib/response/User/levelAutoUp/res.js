import { readPlayer } from "../../../model/xiuxiandata.js";
import "../../../model/index.js";
import { useLevelUp } from "../Level/level.js";
import mw, { selects } from "../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/User/levelAutoUp/res.ts
const regular = /^(#|＃|\/)?自动突破$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return;
	if (player.level_id > 31 || player.lunhui === 0) return;
	Send(Text("已为你开启10次自动突破"));
	let num = 1;
	const autoUp = async () => {
		await useLevelUp(e);
		num++;
		if (num > 10) setTimeout(() => {
			autoUp();
		}, 6e4);
	};
	setTimeout(() => {
		autoUp();
	}, 6e4);
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };