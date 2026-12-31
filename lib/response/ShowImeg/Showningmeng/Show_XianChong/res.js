import mw, { selects } from "../../../mw-captcha.js";
import { getXianChongImage } from "../../../../model/image.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import "../../../../model/index.js";
import { redis } from "../../../../model/api.js";
import { getRedisKey } from "../../../../model/keys.js";
import { Image, Text, useSend } from "alemonjs";

// src/response/ShowImeg/Showningmeng/Show_XianChong/res.ts
const regular = /^(#|＃|\/)?仙宠楼$/;
const CD_MS = 1e4;
function toInt(v, d = 0) {
	const n = Number(v);
	return Number.isFinite(n) ? Math.trunc(n) : d;
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const cdKey = getRedisKey(userId, "petShowCD");
	const now = Date.now();
	const last = toInt(await redis.get(cdKey));
	if (now < last + CD_MS) {
		Send(Text(`查看过于频繁，请${Math.ceil((last + CD_MS - now) / 1e3)}秒后再试`));
		return false;
	}
	await redis.set(cdKey, String(now));
	const img = await getXianChongImage(e);
	if (!img) {
		Send(Text("生成图片失败，请稍后再试"));
		return false;
	}
	const buffer = Buffer.isBuffer(img) ? img : Buffer.from(img);
	Send(Image(buffer));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };