import { convert2integer } from "../../../../model/utils/number.js";
import { getDataList } from "../../../../model/DataList.js";
import { notUndAndNull } from "../../../../model/common.js";
import { existplayer, readPlayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import { addExp4 } from "../../../../model/xiuxian_m.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/Occupation/Occupation/liandan/res.ts
const regular = /^(#|＃|\/)?炼制.*(\*[0-9]*)?$/;
const MAX_BATCH = 999;
const SPECIAL_PILLS = /* @__PURE__ */ new Set([
	"神心丹",
	"九阶淬体丹",
	"九阶玄元丹",
	"起死回生丹"
]);
function toInt(v, d = 0) {
	const n = Number(v);
	return Number.isFinite(n) ? Math.trunc(n) : d;
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await readPlayer(userId);
	if (!player) return false;
	if (player.occupation !== "炼丹师") {
		Send(Text("丹是上午炼的,药是中午吃的,人是下午走的"));
		return false;
	}
	const body = e.MessageText.replace(/^(#|＃|\/)?炼制/, "").trim();
	if (!body) {
		Send(Text("格式: 炼制丹药名*数量(数量可省略)"));
		return false;
	}
	const seg = body.split("*").map((s) => s.trim()).filter(Boolean);
	const danyao = seg[0];
	let n = toInt(convert2integer(seg[1]), 1);
	if (n <= 0) n = 1;
	if (n > MAX_BATCH) n = MAX_BATCH;
	const danfang = (await getDataList("Danfang")).find((item) => item.name === danyao);
	if (!notUndAndNull(danfang)) {
		Send(Text(`世界上没有丹药[${danyao}]的配方`));
		return false;
	}
	if (danfang.level_limit > player.occupation_level) {
		Send(Text(`${danfang.level_limit}级炼丹师才能炼制${danyao}`));
		return false;
	}
	const materials = danfang.materials || [];
	if (materials.length === 0) {
		Send(Text("配方材料缺失"));
		return false;
	}
	for (const m of materials) {
		const have = await existNajieThing(userId, m.name, "草药") || 0;
		const need = m.amount * n;
		if (have < need) {
			Send(Text(`纳戒中拥有 ${m.name} x ${have}，炼制需要 ${need} 份`));
			return false;
		}
	}
	const consumeParts = [];
	for (const m of materials) {
		const need = m.amount * n;
		consumeParts.push(`${m.name}×${need}`);
		await addNajieThing(userId, m.name, "草药", -need);
	}
	const consumeMsg = "消耗" + consumeParts.join("，");
	const totalExp = (Array.isArray(danfang.exp) ? toInt(danfang.exp[1], 0) : 0) * n;
	let finalQty = n;
	if (player.仙宠?.type === "炼丹") {
		if (Math.random() < (player.仙宠.加成 || 0)) {
			finalQty *= 2;
			Send(Text(`你的仙宠${player.仙宠.name}辅佐了你进行炼丹, 成功获得了双倍丹药`));
		} else Send(Text("你的仙宠只是在旁边看着"));
	}
	let resultMsg = "";
	if (SPECIAL_PILLS.has(danyao)) {
		await addNajieThing(userId, danyao, "丹药", finalQty);
		resultMsg = `${consumeMsg} 得到 ${danyao} ${finalQty} 颗，获得炼丹经验 ${totalExp}`;
	} else {
		const lvl = player.occupation_level;
		const r1 = Math.random();
		const r2 = Math.random();
		if (r1 >= .1 + lvl * 3 / 100) {
			await addNajieThing(userId, "凡品" + danyao, "丹药", finalQty);
			resultMsg = `${consumeMsg} 得到 "凡品"${danyao} ${finalQty} 颗，获得炼丹经验 ${totalExp}`;
		} else if (r2 >= .4) {
			await addNajieThing(userId, "极品" + danyao, "丹药", finalQty);
			resultMsg = `${consumeMsg} 得到 "极品"${danyao} ${finalQty} 颗，获得炼丹经验 ${totalExp}`;
		} else {
			await addNajieThing(userId, "仙品" + danyao, "丹药", finalQty);
			resultMsg = `${consumeMsg} 得到 "仙品"${danyao} ${finalQty} 颗，获得炼丹经验 ${totalExp}`;
		}
	}
	await addExp4(userId, totalExp);
	Send(Text(resultMsg));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };