import { getRedisKey } from "../../../../model/keys.js";
import Config_default from "../../../../model/Config.js";
import { redis } from "../../../../model/api.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { addExp } from "../../../../model/economy.js";
import { addQinmidu, existHunyin, fstaddQinmidu } from "../../../../model/qinmidu.js";
import { findQinmidu } from "../../../../types/player.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useMention, useSend } from "alemonjs";

// src/response/Game/Games/Couple/res.ts
const regular = /^(#|＃|\/)?双修$/;
function toInt(v) {
	const n = Number(v);
	return Number.isFinite(n) ? Math.floor(n) : 0;
}
function formatRemain(ms) {
	if (ms <= 0) return "0分 0秒";
	return `${Math.trunc(ms / 6e4)}分 ${Math.trunc(ms % 6e4 / 1e3)}秒`;
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const cf = await Config_default.getConfig("xiuxian", "xiuxian");
	if (!cf?.sw?.couple) return false;
	const A = e.UserId;
	let B;
	try {
		const [mention] = useMention(e);
		const res = await mention.findOne();
		const target = res?.data;
		if (!target || res.code !== 2e3) return false;
		if (target) B = target.UserId;
	} catch {}
	if (!B) return false;
	if (A === B) {
		Send(Text("你咋这么爱撸自己呢?"));
		return false;
	}
	if (!await existplayer(B)) {
		Send(Text("修仙者不可对凡人出手!"));
		return false;
	}
	const cooldownMs = toInt(cf?.CD?.couple) * 6e4;
	const now = Date.now();
	async function checkAndGetRemain(_userId, key) {
		const last = toInt(await redis.get(key));
		return {
			last,
			remain: last + cooldownMs - now
		};
	}
	const keyA = getRedisKey(A, "last_shuangxiu_time");
	const keyB = getRedisKey(B, "last_shuangxiu_time");
	if (cooldownMs > 0) {
		const [{ remain: remainA }, { remain: remainB }] = await Promise.all([checkAndGetRemain(A, keyA), checkAndGetRemain(B, keyB)]);
		if (remainA > 0) {
			Send(Text(`双修冷却:  ${formatRemain(remainA)}`));
			return false;
		}
		if (remainB > 0) {
			Send(Text(`对方双修冷却:  ${formatRemain(remainB)}`));
			return false;
		}
	}
	if (toInt(await redis.get(getRedisKey(B, "couple"))) !== 0) {
		Send(Text("哎哟，你干嘛..."));
		return false;
	}
	const pd = await findQinmidu(A, B);
	const hunyinOfA = await existHunyin(A);
	const hunyinOfB = await existHunyin(B);
	if (hunyinOfA !== "" || hunyinOfB !== "") {
		if (hunyinOfA !== B || hunyinOfB !== A) {
			Send(Text("力争纯爱！禁止贴贴！！"));
			return false;
		}
	} else if (pd === false) await fstaddQinmidu(A, B);
	await Promise.all([redis.set(keyA, now), redis.set(keyB, now)]);
	const scenarios = [
		{
			range: [0, .5],
			base: 28e3,
			intimacy: 30,
			text: "你们双方情意相通，缠绵一晚，都增加了"
		},
		{
			range: [.5, .6],
			base: 21e3,
			intimacy: 20,
			text: "你们双方交心交神，努力修炼，都增加了"
		},
		{
			range: [.6, .7],
			base: 14e3,
			intimacy: 15,
			text: "你们双方共同修炼，过程平稳，都增加了"
		},
		{
			range: [.7, .9],
			base: 520,
			intimacy: 10,
			text: "你们双方努力修炼，但是并进不了状态，都增加了"
		}
	];
	const rand = Math.random();
	const efficiency = Math.random();
	const scenario = scenarios.find((s) => rand > s.range[0] && rand <= s.range[1]);
	if (!scenario) {
		Send(Text("你们双修时心神合一，但是不知道哪来的小孩，惊断了状态"));
		return false;
	}
	const gain = Math.trunc(efficiency * scenario.base);
	await Promise.all([
		addExp(A, gain),
		addExp(B, gain),
		addQinmidu(A, B, scenario.intimacy)
	]);
	Send(Text(`${scenario.text}${gain}修为,亲密度增加了${scenario.intimacy}点`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };