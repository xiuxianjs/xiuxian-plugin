import { redis } from "../../../../model/api.js";
import Config_default from "../../../../model/Config.js";
import { getRedisKey } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { Go, notUndAndNull, sleep } from "../../../../model/common.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import { addCoin, addExp } from "../../../../model/economy.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataList } from "../../../../model/DataList.js";
import { Text, useSend } from "alemonjs";

// src/response/SecretPlace/SecretPlace/GoTimeplace/res.ts
const regular = /^(#|＃|\/)?探索仙府$/;
const FAIL_PRICE = 5e4;
const MIN_REQ_LEVEL_ID = 21;
const MIN_REQ_EXP = 1e5;
function pickRandom(arr) {
	return arr[Math.floor(Math.random() * arr.length)];
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await Go(e)) return false;
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("玩家数据不存在"));
		return false;
	}
	if (!notUndAndNull(player.level_id)) {
		Send(Text("请先#同步信息"));
		return false;
	}
	const selectedName = pickRandom(["无欲天仙", "仙遗之地"]);
	const luck = Math.random();
	await sleep(1e3);
	Send(Text("你在冲水堂发现有人上架了一份仙府地图"));
	await sleep(1e3);
	if (luck > .9) {
		if (player.灵石 < FAIL_PRICE) {
			Send(Text("还没看两眼就被看堂的打手撵了出去说:“哪来的穷小子,不买别看”"));
			return false;
		}
		Send(Text("价格为5w,你觉得特别特别便宜,赶紧全款拿下了,历经九九八十天,到了后发现居然是仙湖游乐场！"));
		await addCoin(userId, -5e4);
		return false;
	}
	const levelInfo = (await getDataList("Level1")).find((l) => l.level_id === player.level_id);
	if (!levelInfo) {
		Send(Text("境界数据缺失"));
		return false;
	}
	if (levelInfo.level_id < MIN_REQ_LEVEL_ID) {
		Send(Text("到了地图上的地点，结果你发现,你尚未达到化神,无法抵御灵气压制"));
		return false;
	}
	const place = (await getDataList("TimePlace")).find((t) => t.name === selectedName);
	if (!place || !notUndAndNull(place.Price)) {
		Send(Text("报错！地点错误，请找群主反馈"));
		return false;
	}
	if (player.灵石 < place.Price) {
		Send(Text(`你发现标价是${place.Price},你买不起赶紧溜了`));
		return false;
	}
	if (player.修为 < MIN_REQ_EXP) {
		Send(Text("到了地图上的地点，发现洞府前有一句前人留下的遗言:‘至少有10w修为才能抵御仙威！’"));
		return false;
	}
	let discountFactor = 1;
	if (await existNajieThing(userId, "仙府通行证", "道具") && player.魔道值 < 1 && (player.灵根.type === "转生" || player.level_id > 41)) {
		discountFactor = 0;
		Send(Text(`${player.名号}使用了道具仙府通行证,本次仙府免费`));
		await addNajieThing(userId, "仙府通行证", "道具", -1);
	}
	const priceToPay = Math.trunc(place.Price * discountFactor);
	if (priceToPay > 0) await addCoin(userId, -priceToPay);
	const cf = await Config_default.getConfig("xiuxian", "xiuxian") || { CD: { timeplace: 10 } };
	const minutes = Number(cf?.CD?.timeplace) || 10;
	const actionTime = minutes * 6e4;
	const actionRecord = {
		action: "探索",
		end_time: Date.now() + actionTime,
		time: actionTime,
		shutup: "1",
		working: "1",
		Place_action: "0",
		Place_actionplus: "1",
		power_up: "1",
		mojie: "1",
		xijie: "1",
		plant: "1",
		mine: "1",
		Place_address: place
	};
	if (e.name === "message.create") actionRecord.group_id = e.ChannelId;
	await redis.set(getRedisKey(String(userId), "action"), JSON.stringify(actionRecord));
	await addExp(userId, -1e5);
	const baseMsg = `你买下了那份地图,历经九九八十一天,终于到达了地图上的${selectedName === "无欲天仙" ? "仙府" : "地点"},` + (selectedName === "无欲天仙" ? `洞府上模糊得刻着[${place.name}仙府]` : "这座洞府仿佛是上个末法时代某个仙人留下的遗迹") + `,你兴奋地冲进去探索机缘,被强大的仙气压制，消耗了${MIN_REQ_EXP}修为成功突破封锁闯了进去${minutes}分钟后归来!`;
	Send(Text(baseMsg));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };