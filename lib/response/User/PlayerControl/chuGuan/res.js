import { getConfig as getConfig$1 } from "../../../../model/Config.js";
import { getString, userKey } from "../../../../model/utils/redisHelper.js";
import { getPlayerAction } from "../../../../model/common.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { handleCultivationSettlement } from "../../../../model/actions/PlayerControlTask.js";
import { Text, useSend } from "alemonjs";

// src/response/User/PlayerControl/chuGuan/res.ts
const regular = /^(#|＃|\/)?出关$/;
const res = onResponse(selects, async (e) => {
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return false;
	const Send = useSend(e);
	const gameAction = await getString(userKey(userId, "game_action"));
	if (gameAction && +gameAction === 1) {
		Send(Text("修仙：游戏进行中..."));
		return false;
	}
	const action = await getPlayerAction(e.UserId);
	if (!action) {
		Send(Text("空闲中"));
		return;
	}
	if (action?.action && action.action === "空闲") {
		Send(Text("空闲中"));
		return;
	}
	if (action?.shutup !== void 0 && +action.shutup !== 0) {
		Send(Text("不在闭关"));
		return;
	}
	const config = await getConfig$1("", "xiuxian");
	handleCultivationSettlement(userId, action, player, config, { callback: (msg) => {
		Send(Text(msg));
	} });
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };