import { readPlayer } from "../../../../model/xiuxiandata.js";
import { readQinmidu, writeQinmidu } from "../../../../model/qinmidu.js";
import "../../../../model/index.js";
import { Daolv, found } from "../daolv.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/Daolv/Daolv/xuanze2/res.ts
const regular = /^(#|＃|\/)?^(我同意|我拒绝)$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (e.UserId !== Daolv.user_B) return false;
	if (Daolv.x === 2) {
		const player_A = await readPlayer(Daolv.user_A);
		const player_B = await readPlayer(Daolv.user_B);
		const qinmidu = await readQinmidu();
		const i = await found(Daolv.user_A, Daolv.user_B);
		if (i !== qinmidu.length) {
			if (e.MessageText === "我同意") {
				qinmidu[i].婚姻 = 0;
				await writeQinmidu(qinmidu);
				Send(Text(`${player_A.名号}和${player_B.名号}和平分手`));
			} else if (e.MessageText === "我拒绝") Send(Text(`${player_B.名号}拒绝了${player_A.名号}提出的建议`));
		}
		clearTimeout(Daolv.chaoshi_time);
		Daolv.set_chaoshi_time(null);
		Daolv.set_x(0);
		return false;
	}
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };