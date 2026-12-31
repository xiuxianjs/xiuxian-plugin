import { existplayer } from "../../../../model/xiuxiandata.js";
import { existNajieThing } from "../../../../model/najie.js";
import "../../../../model/index.js";
import { userLevelMaxUp } from "../level.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/User/Level/LevelMax_up_luck/res.ts
const regular = /^(#|＃|\/)?幸运破体$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	if (!await existNajieThing(userId, "幸运草", "道具")) {
		Send(Text("醒醒，你没有道具【幸运草】!"));
		return false;
	}
	userLevelMaxUp(e, true);
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };