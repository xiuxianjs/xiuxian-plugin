import { existplayer, readPlayer } from "../../../../model/xiuxiandata.js";
import { settripod } from "../../../../model/duanzaofu.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/duanzao/duanzao/getmybook/res.ts
const regular = /^(#|＃|\/)?炼器师能力评测/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await readPlayer(userId);
	if (player.occupation !== "炼器师") {
		Send(Text("你还不是炼器师哦,宝贝"));
		return false;
	}
	if (player.锻造天赋) {
		Send(Text("您已经测评过了"));
		return false;
	}
	const b = await settripod(userId);
	Send(Text(b));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };