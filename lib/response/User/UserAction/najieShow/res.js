import "../../../../model/index.js";
import { redis } from "../../../../model/api.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getNajieImage } from "../../../../model/image.js";
import { getRedisKey } from "../../../../model/keys.js";
import { Image, Text, useSend } from "alemonjs";

// src/response/User/UserAction/najieShow/res.ts
const regular = /^(#|＃|\/)?我的纳戒$/;
function toInt(v, d = 0) {
	const n = Number(v);
	return Number.isFinite(n) ? Math.trunc(n) : d;
}
const CD_MS = 1e4;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const cdKey = getRedisKey(userId, "showNajieCD");
	const lastTs = toInt(await redis.get(cdKey));
	const now = Date.now();
	if (now < lastTs + CD_MS) {
		const remain = lastTs + CD_MS - now;
		const s = Math.ceil(remain / 1e3);
		Send(Text(`请求过于频繁，请${s}秒后再试`));
		return false;
	}
	await redis.set(cdKey, String(now));
	const img = await getNajieImage(e);
	if (!img) {
		Send(Text("纳戒信息生成失败，请稍后重试"));
		return false;
	}
	if (Buffer.isBuffer(img)) {
		Send(Image(img));
		return false;
	}
	Send(Text("图片加载失败"));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };