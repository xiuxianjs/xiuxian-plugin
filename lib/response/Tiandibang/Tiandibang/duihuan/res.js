import { getDataList } from "../../../../model/DataList.js";
import "../../../../model/index.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing } from "../../../../model/najie.js";
import { readTiandibang, writeTiandibang } from "../../../../model/tian.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/Tiandibang/Tiandibang/duihuan/res.ts
const regular = /^(#|＃|\/)?积分兑换(.*)$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	if ((/* @__PURE__ */ new Date()).getDay() !== 0) {
		Send(Text("物品筹备中，等到周日再来兑换吧"));
		return false;
	}
	const thingName = e.MessageText.replace(/^(#|＃|\/)?积分兑换/, "").trim();
	if (!thingName) {
		Send(Text("请输入要兑换的物品名"));
		return false;
	}
	const item = (await getDataList("Tianditang") || []).find((it) => it.name === thingName);
	if (!item) {
		Send(Text(`天地堂还没有这样的东西: ${thingName}`));
		return false;
	}
	const needPoint = Number(item.积分) || 0;
	if (needPoint <= 0) {
		Send(Text("该物品不可兑换"));
		return false;
	}
	const rank = await readTiandibang();
	if (!Array.isArray(rank) || rank.length === 0) {
		Send(Text("请先报名!"));
		return false;
	}
	const row = rank.find((r) => String(r.qq) === String(userId));
	if (!row) {
		Send(Text("请先报名!"));
		return false;
	}
	if (row.积分 < needPoint) {
		Send(Text(`积分不足, 还需 ${needPoint - row.积分} 积分兑换 ${thingName}`));
		return false;
	}
	row.积分 -= needPoint;
	await addNajieThing(userId, thingName, item.class, 1);
	await writeTiandibang(rank);
	Send(Text(`兑换成功! 获得[${thingName}], 剩余[${row.积分}]积分\n可以在【我的纳戒】中查看`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };