import { existplayer, readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/shenjie/shenren/add_lingeng/res.ts
const regular = /^(#|＃|\/)?供奉神石$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const x = await existNajieThing(userId, "神石", "道具");
	if (!x) {
		Send(Text("你没有神石"));
		return false;
	}
	const player = await readPlayer(userId);
	if (player.魔道值 > 0 || player.灵根.type !== "转生" && player.level_id < 42) {
		Send(Text("你尝试供奉神石,但是失败了"));
		return false;
	}
	player.神石 += x;
	await writePlayer(userId, player);
	Send(Text("供奉成功,当前供奉进度" + player.神石 + "/200"));
	await addNajieThing(userId, "神石", "道具", -x);
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };