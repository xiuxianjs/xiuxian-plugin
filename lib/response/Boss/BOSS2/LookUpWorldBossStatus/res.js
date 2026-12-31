import "../../../../model/index.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { InitWorldBoss2, bossStatus, isBossWord2 } from "../../../../model/boss.js";
import { KEY_WORLD_BOOS_STATUS_TWO } from "../../../../model/keys.js";
import mw from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/Boss/BOSS2/LookUpWorldBossStatus/res.ts
const selects = onSelects(["message.create"]);
const regular = /^(#|＃|\/)?金角大王状态$/;
function formatNum(n) {
	const v = Number(n);
	return Number.isFinite(v) ? v.toLocaleString("zh-CN") : "0";
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) {
		Send(Text("你还未开始修仙"));
		return false;
	}
	if (!await isBossWord2()) {
		Send(Text("金角大王未刷新"));
		return;
	}
	const bossStatusResult = await bossStatus("2");
	if (bossStatusResult === "dead") {
		Send(Text("金角大王已经被击败了，请等待下次刷新"));
		return;
	} else if (bossStatusResult === "initializing") {
		Send(Text("金角大王正在初始化，请稍后"));
		return;
	}
	const statusStr = await getDataJSONParseByKey(KEY_WORLD_BOOS_STATUS_TWO);
	if (!statusStr) {
		InitWorldBoss2();
		Send(Text("状态数据缺失，开始重新初始化！"));
		return false;
	}
	const reply = `----金角大王状态----\n攻击:????????????\n防御:????????????\n血量:${formatNum(statusStr.Health)}\n奖励:${formatNum(statusStr.Reward)}`;
	Send(Text(reply));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };