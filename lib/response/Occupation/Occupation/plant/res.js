import "../../../../model/index.js";
import { formatRemaining, isActionRunning, normalizeDurationMinutes, readAction, remainingMs, startAction } from "../../../../model/actionHelper.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import { getString, setValue, userKey } from "../../../../model/utils/redisHelper.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/Occupation/Occupation/plant/res.ts
const regular = /^(#|＃|\/)?(采药$)|(采药(.*)(分|分钟)$)/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return;
	if (+await getString(userKey(userId, "game_action")) === 1) {
		Send(Text("修仙：游戏进行中..."));
		return false;
	}
	if (player.occupation !== "采药师") {
		Send(Text("您采药，您配吗?"));
		return false;
	}
	const timeRaw = e.MessageText.replace(/^(#|＃|\/)?采药/, "").replace("分钟", "");
	const time = normalizeDurationMinutes(timeRaw, 15, 48, 30);
	const current = await readAction(userId);
	if (isActionRunning(current)) {
		Send(Text(`正在${current?.action}中，剩余时间:${formatRemaining(remainingMs(current))}`));
		return false;
	}
	const action_time = time * 60 * 1e3;
	const arr = await startAction(userId, "采药", action_time, {
		plant: "0",
		shutup: "1",
		working: "1",
		Place_action: "1",
		Place_actionplus: "1",
		power_up: "1",
		mojie: "1",
		xijie: "1",
		mine: "1",
		group_id: e.name === "message.create" ? e.ChannelId : void 0
	});
	await setValue(userKey(userId, "action"), arr);
	Send(Text(`现在开始采药${time}分钟`));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };