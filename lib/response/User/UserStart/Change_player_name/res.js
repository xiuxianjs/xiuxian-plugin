import { redis } from "../../../../model/api.js";
import "../../../../model/index.js";
import { shijianc } from "../../../../model/common.js";
import { existplayer, readNajie, readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing } from "../../../../model/najie.js";
import { showPlayer } from "../user.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getRedisKey } from "../../../../model/keys.js";
import { Text, useSend } from "alemonjs";

// src/response/User/UserStart/Change_player_name/res.ts
const regular = /^(#|＃|\/)?(改名|设置道宣).*$/;
const regularCut = /^(#|＃|\/)?(改名|设置道宣)/;
function getDayStruct(ts) {
	const n = Number(ts);
	if (!Number.isFinite(n) || n <= 0) return null;
	try {
		return shijianc(n);
	} catch {
		return null;
	}
}
function sameDay(a, b) {
	return !!a && !!b && a.Y === b.Y && a.M === b.M && a.D === b.D;
}
function cleanInput(raw) {
	return raw.replace(regularCut, "").replace(/\s+/g, "").replace(/\+/g, "");
}
function isMessageEvent(ev) {
	return !!ev && typeof ev === "object" && "MessageText" in ev;
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const isRename = /改名/.test(e.MessageText);
	const raw = cleanInput(e.MessageText);
	if (isRename) {
		if (raw.length === 0) {
			Send(Text("改名格式为:【#改名张三】请输入正确名字"));
			return false;
		}
		if (raw.length > 8) {
			Send(Text("玩家名字最多八字"));
			return false;
		}
		const now = Date.now();
		const lastKey = getRedisKey(userId, "last_setname_time");
		const player = await readPlayer(userId);
		if (!player) {
			Send(Text("玩家数据异常"));
			return false;
		}
		const najie = await readNajie(userId);
		if (!najie?.道具 || najie.道具.length === 0) {
			Send(Text("你没有更名卡"));
			return false;
		}
		if (najie?.道具 && najie?.道具?.length > 0) {
			if (!najie.道具.find((i) => i.name === "更名卡")) {
				Send(Text("你没有更名卡"));
				return false;
			}
		}
		await addNajieThing(userId, "更名卡", "道具", -1);
		const cost = 1e3;
		if (typeof player.灵石 !== "number" || player.灵石 < cost) {
			Send(Text(`改名需要${cost}灵石`));
			return false;
		}
		player.名号 = raw;
		player.灵石 -= cost;
		await writePlayer(userId, player);
		await redis.set(lastKey, String(now));
		if (isMessageEvent(e)) showPlayer(e);
		return false;
	}
	if (raw.length === 0) return false;
	if (raw.length > 50) {
		Send(Text("道宣最多50字符"));
		return false;
	}
	const now = Date.now();
	const today = shijianc(now);
	const lastKey = getRedisKey(userId, "last_setxuanyan_time");
	if (sameDay(today, getDayStruct(await redis.get(lastKey)))) {
		Send(Text("每日仅可更改一次"));
		return false;
	}
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("玩家数据异常"));
		return false;
	}
	player.宣言 = raw;
	await writePlayer(userId, player);
	await redis.set(lastKey, String(now));
	if (isMessageEvent(e)) showPlayer(e);
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };