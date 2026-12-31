import { redis } from "../../../model/api.js";
import "../../../model/index.js";
import { getDataList } from "../../../model/DataList.js";
import { formatRemaining, isActionRunning, readAction, remainingMs, startAction } from "../../../model/actionHelper.js";
import { getString, setValue, userKey } from "../../../model/utils/redisHelper.js";
import { shijianc } from "../../../model/common.js";
import { existplayer, readPlayer, writePlayer } from "../../../model/xiuxiandata.js";
import mw, { selects } from "../../mw-captcha.js";
import { readShop, writeShop } from "../../../model/shop.js";
import { setDataByUserId } from "../../../model/Redis.js";
import { getRedisKey } from "../../../model/keys.js";
import { Text, useSend } from "alemonjs";

// src/response/Xijie/xijie/res.ts
const regular = /^(#|＃|\/)?洗劫.*$/;
function isShopItem(v) {
	return !!v && typeof v === "object" && "name" in v;
}
const num = (v, d = 0) => {
	const n = Number(v);
	return Number.isFinite(n) ? n : d;
};
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	if (await getString(userKey(userId, "game_action")) === "1") {
		Send(Text("修仙：游戏进行中..."));
		return false;
	}
	const current = await readAction(userId);
	if (isActionRunning(current)) {
		Send(Text(`正在${current?.action}中,剩余时间:${formatRemaining(remainingMs(current))}`));
		return false;
	}
	const now_time = Date.now();
	const lastxijie_raw = await redis.get(getRedisKey(userId, "lastxijie_time"));
	const lastxijie_time = lastxijie_raw ? parseInt(lastxijie_raw, 10) : 0;
	const cdMs = 72e5;
	if (now_time < lastxijie_time + cdMs) {
		const remain = lastxijie_time + cdMs - now_time;
		Send(Text(`每120分钟洗劫一次，正在CD中，剩余cd: ${formatRemaining(remain)}`));
		return false;
	}
	const Today = shijianc(now_time);
	if (Today.h > 19 && Today.h < 21) {
		Send(Text("每日20-21点商店修整中,请过会再来"));
		return false;
	}
	const didian = e.MessageText.replace(/^(#|＃|\/)?洗劫/, "").trim();
	if (!didian) {
		Send(Text("请指定洗劫目标地点"));
		return false;
	}
	let shop = await readShop();
	if (!Array.isArray(shop) || shop.length === 0) {
		const converted = (await getDataList("Shop")).map((item) => ({
			name: item.name,
			price: num(item.price),
			one: (item.one || []).map((g) => ({
				name: g.name,
				数量: g.数量
			}))
		}));
		await writeShop(converted);
		shop = await readShop();
	}
	const index = shop.findIndex((s) => isShopItem(s) && s.name === didian);
	if (index === -1) return false;
	const target = shop[index];
	if (!isShopItem(target)) {
		Send(Text("目标商店数据异常"));
		return false;
	}
	if (num(target.state) === 1) {
		Send(Text(`${didian}已经戒备森严了,还是不要硬闯好了`));
		return false;
	}
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("玩家数据异常"));
		return false;
	}
	const grade = Math.max(1, num(target.Grade, 1));
	const Price = num(target.price, 0) * grade;
	const buff = grade + 1;
	if (num(player.灵石) < Price) {
		Send(Text("灵石不足,无法进行强化"));
		return false;
	}
	player.灵石 = num(player.灵石) - Price;
	let msg = `你消费了${Price}灵石,防御力和生命值提高了${Math.trunc((buff - buff / (1 + grade * .05)) * 100)}%`;
	player.魔道值 = num(player.魔道值) + 25 * grade;
	await writePlayer(userId, player);
	target.state = 1;
	await writeShop(shop);
	const linggenRaw = player.灵根;
	const linggen = linggenRaw && typeof linggenRaw === "object" ? linggenRaw : null;
	const faqiu = linggen ? num(linggen["法球倍率"], 0) : 0;
	const pRec = player;
	const playerA = {
		名号: String(pRec["名号"] ?? ""),
		攻击: num(pRec["攻击"]),
		防御: Math.floor(num(pRec["防御"]) * buff),
		当前血量: Math.floor(num(pRec["血量上限"]) * buff),
		暴击率: num(pRec["暴击率"]),
		灵根: linggen || {},
		法球倍率: faqiu,
		魔值: num(pRec["魔道值"]) > 999 ? 1 : 0
	};
	const arr = await startAction(userId, "洗劫", 9e5, {
		shutup: "1",
		working: "1",
		Place_action: "1",
		mojie: "1",
		Place_actionplus: "1",
		power_up: "1",
		xijie: "0",
		plant: "1",
		mine: "1",
		group_id: e.name === "message.create" ? e.ChannelId : void 0,
		Place_address: target,
		playerA
	});
	await setValue(userKey(userId, "action"), arr);
	await setDataByUserId(userId, "lastxijie_time", now_time);
	msg += `\n开始前往${didian},祝你好运!`;
	Send(Text(msg));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };