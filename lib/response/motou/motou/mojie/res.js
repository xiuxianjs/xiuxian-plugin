import "../../../../model/index.js";
import { formatRemaining, isActionRunning, readAction, remainingMs, startAction } from "../../../../model/actionHelper.js";
import { existplayer, readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import { getString, setValue, userKey } from "../../../../model/utils/redisHelper.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/motou/motou/mojie/res.ts
const regular = /^(#|＃|\/)?堕入魔界$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	if (await getString(userKey(userId, "game_action")) === "1") {
		Send(Text("修仙：游戏进行中..."));
		return false;
	}
	const current = await readAction(userId);
	if (isActionRunning(current)) {
		Send(Text(`正在${current?.action}中,剩余时间:${formatRemaining(remainingMs(current))}`));
		return false;
	}
	const player = await readPlayer(userId);
	if (player.魔道值 < 1e3) {
		Send(Text("你不是魔头"));
		return false;
	}
	if (player.修为 < 4e6) {
		Send(Text("修为不足"));
		return false;
	}
	player.魔道值 -= 100;
	player.修为 -= 4e6;
	await writePlayer(userId, player);
	const time = 60;
	const arr = await startAction(userId, "魔界", 36e5, {
		shutup: "1",
		working: "1",
		Place_action: "1",
		mojie: "0",
		Place_actionplus: "1",
		power_up: "1",
		xijie: "1",
		plant: "1",
		mine: "1",
		cishu: 10,
		group_id: e.name === "message.create" ? e.ChannelId : void 0
	});
	await setValue(userKey(userId, "action"), arr);
	Send(Text(`开始进入魔界,${time}分钟后归来!`));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };