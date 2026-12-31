import "../../../../model/index.js";
import { readAction, stopAction } from "../../../../model/actionHelper.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { getString, userKey } from "../../../../model/utils/redisHelper.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/SecretPlace/SecretPlace/Giveup/res.ts
const regular = /^(#|＃|\/)?逃离/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	if (await getString(userKey(userId, "game_action")) === "1") {
		Send(Text("修仙：游戏进行中..."));
		return false;
	}
	const action = await readAction(userId);
	if (action && (action.Place_action === "0" || action.Place_actionplus === "0" || action.mojie === "0")) {
		await stopAction(userId, {
			is_jiesuan: 1,
			shutup: "1",
			working: "1",
			power_up: "1",
			Place_action: "1",
			Place_actionplus: "1",
			mojie: "1"
		});
		Send(Text("你已逃离！"));
		return false;
	}
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };