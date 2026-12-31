import { convert2integer } from "../../../../model/utils/number.js";
import { pushInfo, redis } from "../../../../model/api.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { existplayer, readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import { getRedisKey } from "../../../../model/keys.js";
import { getAuctionKeyManager } from "../../../../model/auction.js";
import { Text, useSend } from "alemonjs";

// src/response/Occupation/Occupation/xuanshang_sb/res.ts
const regular = /^(#|＃|\/)?悬赏.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("玩家数据读取失败"));
		return false;
	}
	const rest = e.MessageText.replace(/^(#|＃|\/)?悬赏/, "").trim();
	if (!rest) {
		Send(Text("格式: 悬赏qq号*金额 (例:#悬赏123456*300000)"));
		return false;
	}
	const code = rest.split("*");
	const targetQQ = code[0].trim();
	if (!/^\d{5,}$/.test(targetQQ)) {
		Send(Text("目标QQ格式不正确"));
		return false;
	}
	let money = convert2integer(code[1]);
	if (!Number.isFinite(money)) money = 0;
	const MIN_BOUNTY = 3e5;
	if (money < MIN_BOUNTY) money = MIN_BOUNTY;
	if (money > 1e9) money = 1e9;
	if ((player.灵石 || 0) < money) {
		Send(Text("您手头这点灵石,似乎在说笑"));
		return false;
	}
	if (!await existplayer(targetQQ)) {
		Send(Text("世间没有这人"));
		return false;
	}
	const player_B = await readPlayer(targetQQ);
	if (!player_B) {
		Send(Text("查询目标玩家数据失败"));
		return false;
	}
	const bountyRecord = {
		名号: player_B.名号,
		QQ: targetQQ,
		赏金: money
	};
	const actionKey = getRedisKey("1", "shangjing");
	const raw = await redis.get(actionKey);
	let list = [];
	if (raw) try {
		const parsed = JSON.parse(raw);
		if (Array.isArray(parsed)) list = parsed.filter((v) => v && typeof v === "object");
	} catch {
		list = [];
	}
	list.push(bountyRecord);
	player.灵石 = (player.灵石 || 0) - money;
	await writePlayer(userId, player);
	await redis.set(actionKey, JSON.stringify(list));
	Send(Text("悬赏成功!"));
	const msg = `【全服公告】${player_B.名号}被悬赏了${money}灵石`;
	const groupListKey = await getAuctionKeyManager().getAuctionGroupListKey();
	const groupList = await redis.smembers(groupListKey);
	for (const group of groupList) pushInfo(group, true, msg);
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };