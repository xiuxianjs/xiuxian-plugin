import mw, { selects } from "../../../mw-captcha.js";
import { getSupermarketImage } from "../../../../model/image.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import "../../../../model/index.js";
import { redis } from "../../../../model/api.js";
import { getRedisKey } from "../../../../model/keys.js";
import { Image, Text, useSend } from "alemonjs";

// src/response/Exchange/Exchange/show_supermarket/res.ts
const regular = /^(#|＃|\/)?冲水堂(装备|丹药|功法|道具|草药|仙宠|材料)?$/;
const VALID = [
	"装备",
	"丹药",
	"功法",
	"道具",
	"草药",
	"仙宠",
	"材料"
];
const CD_MS = 1e4;
function toInt(v, d = 0) {
	const n = Number(v);
	return Number.isFinite(n) ? Math.trunc(n) : d;
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const cdKey = getRedisKey(userId, "supermarketCD");
	const now = Date.now();
	const lastTs = toInt(await redis.get(cdKey));
	if (now < lastTs + CD_MS) {
		Send(Text(`查看过于频繁，请${Math.ceil((lastTs + CD_MS - now) / 1e3)}秒后再试`));
		return false;
	}
	await redis.set(cdKey, String(now));
	const raw = e.MessageText.replace(/^(#|＃|\/)?冲水堂/, "").trim();
	const cate = VALID.find((v) => v === raw) || void 0;
	if (raw && !cate) {
		Send(Text("类别无效，可选: " + VALID.join("/")));
		return false;
	}
	const img = await getSupermarketImage(e, cate);
	if (!img) {
		Send(Text("生成列表失败，请稍后再试"));
		return false;
	}
	const buffer = Buffer.isBuffer(img) ? img : Buffer.from(img);
	Send(Image(buffer));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };