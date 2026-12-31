import { getString, userKey } from "../../../../model/utils/redisHelper.js";
import "../../../../model/index.js";
import { getPlayerAction } from "../../../../model/common.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { formatRemaining, isActionRunning, normalizeBiguanMinutes, startAction } from "../../../../model/actionHelper.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/User/PlayerControl/Biguan/res.ts
const regular = /^(#|＃|\/)?(闭关$)|(闭关(.*)(分|分钟)$)/;
const res = onResponse(selects, async (e) => {
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const Send = useSend(e);
	const gameAction = await getString(userKey(userId, "game_action"));
	if (gameAction && +gameAction === 1) {
		Send(Text("修仙：游戏进行中..."));
		return false;
	}
	const action = await getPlayerAction(e.UserId);
	if (isActionRunning(action)) {
		const now = Date.now();
		const remain = action.end_time - now;
		Send(Text(`正在${action.action}中,剩余时间:${formatRemaining(remain)}`));
		return false;
	}
	if (action?.shutup !== void 0 && +action.shutup === 0) {
		Send(Text("已经在闭关"));
		return;
	}
	if (action?.action && action.action !== "空闲") {
		Send(Text("不空闲"));
		return;
	}
	const timeStr = e.MessageText.replace(/^(#|＃|\/)?/, "").replace("闭关", "").replace(/[分分钟钟]/g, "").trim();
	const parsed = parseInt(timeStr, 10);
	const time = normalizeBiguanMinutes(Number.isNaN(parsed) ? void 0 : parsed);
	const actionTime = time * 60 * 1e3;
	await startAction(userId, "闭关", actionTime, {
		plant: "1",
		shutup: "0",
		working: "1",
		Place_action: "1",
		Place_actionplus: "1",
		power_up: "1",
		mojie: "1",
		xijie: "1",
		mine: "1"
	});
	Send(Text(`现在开始闭关${time}分钟,两耳不闻窗外事了`));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };