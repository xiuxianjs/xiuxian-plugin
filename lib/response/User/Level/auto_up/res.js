import { existplayer, readPlayer } from "../../../../model/xiuxiandata.js";
import "../../../../model/index.js";
import { useLevelUp, userLevelMaxUp } from "../level.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/User/Level/auto_up/res.ts
const regular = /^(#|＃|\/)?自动(突破|破体)$/;
const timeout = {};
const autoBreakthroughStatus = {};
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await readPlayer(userId);
	if (!player || player.level_id > 31 || player.level_id === 0) return false;
	if (autoBreakthroughStatus[userId]) {
		Send(Text("自动升级境界已在进行中，请勿重复使用"));
		return false;
	}
	const isBreakthrough = /突破/.test(e.MessageText);
	if (timeout[userId]) clearTimeout(timeout[userId]);
	let num = 1;
	const max = e.Platform === "qqbot" ? 4 : 10;
	Send(Text(`已为你开启${max}次自动升级境界`));
	autoBreakthroughStatus[userId] = true;
	const performAutoBreakthrough = () => {
		if (num > max) {
			autoBreakthroughStatus[userId] = false;
			if (timeout[userId]) clearTimeout(timeout[userId]);
			return;
		}
		if (isBreakthrough) useLevelUp(e);
		else userLevelMaxUp(e, false);
		num++;
		if (num <= max) timeout[userId] = setTimeout(performAutoBreakthrough, 185e3);
		else {
			autoBreakthroughStatus[userId] = false;
			if (timeout[userId]) clearTimeout(timeout[userId]);
		}
	};
	timeout[userId] = setTimeout(performAutoBreakthrough, 185e3);
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };