import { convert2integer } from "../../../../model/utils/number.js";
import { redis } from "../../../../model/api.js";
import { getRedisKey } from "../../../../model/keys.js";
import { startAction } from "../../../../model/actionHelper.js";
import "../../../../model/index.js";
import { Go, notUndAndNull } from "../../../../model/common.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import { addCoin } from "../../../../model/economy.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import { isUserMonthCard } from "../../../../model/currency.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataList } from "../../../../model/DataList.js";
import { Text, useSend } from "alemonjs";

// src/response/SecretPlace/SecretPlaceplus/Gosecretplace/res.ts
const regular = /^(#|＃|\/)?沉迷秘境.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await Go(e)) return false;
	let didian = e.MessageText.replace(/^(#|＃|\/)?沉迷秘境/, "");
	const code = didian.split("*");
	didian = code[0];
	const i = convert2integer(code[1]);
	if (i > 12) return false;
	const weizhi = (await getDataList("Didian")).find((item) => item.name === didian);
	if (!notUndAndNull(weizhi)) return false;
	const player = await readPlayer(userId);
	if (!player) return;
	const placeUnknown = weizhi;
	if (!placeUnknown || typeof placeUnknown !== "object" || !("Price" in placeUnknown) || !("name" in placeUnknown) || typeof placeUnknown.Price !== "number") return false;
	const place = placeUnknown;
	if (player.灵石 < place.Price * 10 * i) {
		Send(Text("没有灵石寸步难行,攒到" + place.Price * 10 * i + "灵石才够哦~"));
		return false;
	}
	const isMonth = await isUserMonthCard(userId);
	if (didian === "大千世界" && !isMonth) {
		Send(Text("该秘境不支持沉迷哦"));
		return false;
	}
	if (didian === "桃花岛") {
		Send(Text("该秘境不支持沉迷哦"));
		return false;
	}
	const keyCount = await existNajieThing(userId, "秘境之匙", "道具");
	if (typeof keyCount === "number" && keyCount >= i) await addNajieThing(userId, "秘境之匙", "道具", -i);
	else {
		Send(Text("你没有足够数量的秘境之匙"));
		return false;
	}
	const Price = place.Price * 10 * i;
	await addCoin(userId, -Price);
	const time = i * 10 * 5 + 10;
	const action_time = 6e4 * time;
	const arr = await startAction(userId, "历练", action_time, {
		shutup: "1",
		working: "1",
		Place_action: "1",
		Place_actionplus: "0",
		power_up: "1",
		mojie: "1",
		xijie: "1",
		plant: "1",
		mine: "1",
		cishu: i * 10,
		Place_address: place,
		group_id: e.name === "message.create" ? e.ChannelId : void 0
	});
	await redis.set(getRedisKey(userId, "action"), JSON.stringify(arr));
	Send(Text("开始降临" + didian + "," + time + "分钟后归来!"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };