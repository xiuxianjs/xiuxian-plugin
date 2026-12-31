import { getDataList } from "../../../../model/DataList.js";
import { existplayer, readPlayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/motou/motou/xianji/res.ts
const regular = /^(#|＃|\/)?献祭魔石$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("玩家数据读取失败"));
		return false;
	}
	if ((Number(player.魔道值) || 0) < 1e3) {
		Send(Text("你不是魔头"));
		return false;
	}
	const COST = 8;
	const hasCount = await existNajieThing(userId, "魔石", "道具");
	const owned = Number(hasCount) || 0;
	if (owned <= 0) {
		Send(Text("你没有魔石"));
		return false;
	}
	if (owned < COST) {
		Send(Text(`魔石不足${COST}个,当前魔石数量${owned}个`));
		return false;
	}
	const pool = (await getDataList("Xingge"))[0]?.one;
	if (!Array.isArray(pool) || pool.length === 0) {
		Send(Text("奖励配置缺失"));
		return false;
	}
	await addNajieThing(userId, "魔石", "道具", -8);
	const prize = pool[Math.floor(Math.random() * pool.length)];
	if (!prize || typeof prize !== "object" || !prize.name) {
		Send(Text("奖励生成失败"));
		return false;
	}
	const name = prize.name;
	const cls = prize.class || "道具";
	Send(Text("获得了" + name));
	await addNajieThing(userId, name, cls, 1);
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };