import { redis } from "../../../../model/api.js";
import Config_default from "../../../../model/Config.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { addNajieThing } from "../../../../model/najie.js";
import { getRedisKey, keys } from "../../../../model/keys.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import { Text, useSend } from "alemonjs";

// src/response/Garden/Garden/Get_vegetable/res.ts
const regular = /^(#|＃|\/)?拔苗助长.*$/;
function toInt(v, def = 0) {
	const n = Number(v);
	return Number.isFinite(n) ? Math.floor(n) : def;
}
function formatRemain(ms) {
	if (ms <= 0) return "0分0秒";
	return `${Math.trunc(ms / 6e4)}分${Math.trunc(ms % 6e4 / 1e3)}秒`;
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await getDataJSONParseByKey(keys.player(userId));
	if (!player) return;
	const guildName = player?.宗门?.宗门名称;
	if (!guildName) {
		Send(Text("您未加入宗门，无法拔苗助长"));
		return false;
	}
	const ass = await getDataJSONParseByKey(keys.association(guildName));
	if (!ass) {
		Send(Text("宗门不存在, 如有必要可聊系管理员!"));
		return;
	}
	const garden = ass["药园"];
	if (!garden || toInt(garden.药园等级) <= 1) {
		Send(Text("药园等级太低，可远观不可亵玩焉"));
		return false;
	}
	const cdMinutes = toInt((await Config_default.getConfig("xiuxian", "xiuxian"))?.CD?.garden);
	const cdMs = cdMinutes * 6e4;
	const now = Date.now();
	const lastKey = getRedisKey(userId, "last_garden_time");
	const remain = toInt(await redis.get(lastKey)) + cdMs - now;
	if (cdMs > 0 && remain > 0) {
		Send(Text(`每${cdMinutes}分钟拔苗一次。cd: ${formatRemain(remain)}`));
		return false;
	}
	const rawName = e.MessageText.replace(/^(#|＃|\/)?拔苗助长/, "").trim();
	if (!rawName) {
		Send(Text("请输入要拔苗助长的作物名称"));
		return false;
	}
	const crops = Array.isArray(garden.作物) ? garden.作物 : [];
	const targetIndex = crops.findIndex((c) => c?.name === rawName);
	if (targetIndex === -1) {
		Send(Text("您拔错了吧！掣电树chedianshu"));
		await redis.set(lastKey, now);
		return false;
	}
	const crop = crops[targetIndex];
	const ts = toInt(crop.ts, 1);
	const matureKey = `xiuxian:${ass.宗门名称}${rawName}`;
	let matureAt = toInt(await redis.get(matureKey), 0);
	if (matureAt === 0) {
		matureAt = now + 864e5 * ts;
		crop.start_time = now;
		await redis.set(matureKey, matureAt);
		await setDataJSONStringifyByKey(keys.association(ass.宗门名称), ass);
	}
	const accelerate = 18e5;
	if (now + accelerate < matureAt) {
		matureAt -= accelerate;
		await redis.set(matureKey, matureAt);
		await redis.set(lastKey, now);
		const remainAfter = matureAt - now;
		Send(Text(`作物${rawName}加速成功，减少1800000成熟度，剩余${remainAfter}成熟度`));
		return false;
	}
	Send(Text(`作物${rawName}已成熟，被${userId}${player?.名号 || ""}摘取, 放入纳戒了`));
	await addNajieThing(userId, rawName, "草药", 1);
	const nextMature = now + 864e5 * ts;
	crop.start_time = now;
	await setDataJSONStringifyByKey(keys.association(ass.宗门名称), ass);
	await Promise.all([redis.set(matureKey, nextMature), redis.set(lastKey, now)]);
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };