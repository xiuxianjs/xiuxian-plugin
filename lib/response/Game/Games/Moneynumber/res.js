import { getRedisKey } from "../../../../model/keys.js";
import Config_default from "../../../../model/Config.js";
import { redis } from "../../../../model/api.js";
import { Go } from "../../../../model/common.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { game } from "../game.js";
import { Text, useSend } from "alemonjs";

// src/response/Game/Games/Moneynumber/res.ts
const regular = /^(#|＃|\/)?金银坊$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return false;
	const cf = await Config_default.getConfig("xiuxian", "xiuxian");
	if (cf?.sw?.Moneynumber !== true) return false;
	if (!await Go(e)) return false;
	const toInt = (v, d = 0) => {
		const n = Number(v);
		return Number.isFinite(n) ? n : d;
	};
	if (toInt(player.灵石) < 1e4) {
		await redis.set(getRedisKey(userId, "last_game_time"), Date.now());
		await redis.del(getRedisKey(userId, "game_action"));
		game.yazhu[userId] = 0;
		Send(Text("媚娘：钱不够也想玩？"));
		return false;
	}
	const gameAction = await redis.get(getRedisKey(userId, "game_action"));
	if (gameAction && +gameAction === 1) {
		Send(Text("媚娘：猜大小正在进行哦!"));
		return false;
	}
	const last_game_time_raw = await redis.get(getRedisKey(userId, "last_game_time"));
	let last_game_time = Number(last_game_time_raw);
	if (!Number.isFinite(last_game_time)) last_game_time = 0;
	const transferTimeout = toInt(cf?.CD?.gambling, 30) * 1e3;
	if (Date.now() < last_game_time + transferTimeout) {
		const left = last_game_time + transferTimeout - Date.now();
		const game_s = Math.ceil(left / 1e3);
		Send(Text(`每${transferTimeout / 1e3}秒游玩一次。\ncd: ${game_s}秒`));
		return false;
	}
	await redis.set(getRedisKey(userId, "last_game_time"), Date.now());
	await redis.set(getRedisKey(userId, "game_action"), 1);
	Send(Text("媚娘：发送[#投入+数字]或[#梭哈]\n>取消请发送【取消投入】或【取消梭哈】"));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };