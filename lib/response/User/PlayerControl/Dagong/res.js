import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getPlayerAction } from "../../../../model/common.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import { getString, userKey } from "../../../../model/utils/redisHelper.js";
import { isActionRunning, normalizeDurationMinutes, startAction } from "../../../../model/actionHelper.js";
import { Text, useSend } from "alemonjs";

// src/response/User/PlayerControl/Dagong/res.ts
const regular = /^(#|＃|\/)?(降妖$)|(降妖(.*)(分|分钟)$)/;
const res = onResponse(selects, async (e) => {
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return false;
	const Send = useSend(e);
	if (player.当前血量 < 200) {
		Send(Text("你都伤成这样了,先去疗伤吧"));
		return false;
	}
	const gameAction = await getString(userKey(userId, "game_action"));
	if (gameAction && +gameAction === 1) {
		Send(Text("修仙：游戏进行中..."));
		return false;
	}
	const action = await getPlayerAction(e.UserId);
	if (isActionRunning(action)) {
		const now = Date.now();
		const rest = action.end_time - now;
		const m = Math.floor(rest / 6e4);
		const s = Math.floor((rest - m * 6e4) / 1e3);
		Send(Text(`正在${action.action}中,剩余时间:${m}分${s}秒`));
		return false;
	}
	if (action?.working !== void 0 && +action.working === 0) {
		Send(Text("已经在降妖"));
		return;
	}
	if (action?.action && action.action !== "空闲") {
		Send(Text("不空闲"));
		return;
	}
	let timeStr = e.MessageText.replace(/^(#|＃|\/)?/, "");
	timeStr = timeStr.replace("降妖", "").replace("分", "").replace("钟", "");
	const time = normalizeDurationMinutes(timeStr, 15, 48, 15);
	const actionTime = time * 60 * 1e3;
	await startAction(userId, "降妖", actionTime, {
		plant: "1",
		shutup: "1",
		working: "0",
		Place_action: "1",
		Place_actionplus: "1",
		power_up: "1",
		mojie: "1",
		xijie: "1",
		mine: "1"
	});
	Send(Text(`现在开始降妖${time}分钟`));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };