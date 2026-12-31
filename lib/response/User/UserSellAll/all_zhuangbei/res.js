import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { existplayer, readPlayer } from "../../../../model/xiuxiandata.js";
import { insteadEquipment } from "../../../../model/najie.js";
import { foundthing } from "../../../../model/cultivation.js";
import { getEquipmentImage } from "../../../../model/image.js";
import { getDataList } from "../../../../model/DataList.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import { Image, Text, useSend } from "alemonjs";

// src/response/User/UserSellAll/all_zhuangbei/res.ts
const regular = /^(#|＃|\/)?一键装备$/;
function num(v, d = 0) {
	const num = Number(v);
	if (isNaN(num) || !isFinite(num)) return d;
	return num;
}
async function calcBaseThree(player) {
	const levelObj = (await getDataList("Level1")).find((i) => i["level_id"] === player.level_id);
	const phyObj = (await getDataList("Level2")).find((i) => i["level_id"] === player.Physique_id);
	if (!levelObj || !phyObj) return null;
	return [
		num(levelObj.基础攻击) + num(player.攻击加成) + num(phyObj.基础攻击),
		num(levelObj.基础防御) + num(player.防御加成) + num(phyObj.基础防御),
		num(levelObj.基础血量) + num(player.生命加成) + num(phyObj.基础血量)
	];
}
function score(e, base) {
	return e.atk < 10 && e.def < 10 && e.HP < 10 ? e.atk * base[0] * .43 + e.def * base[1] * .16 + e.HP * base[2] * .41 : e.atk * .43 + e.def * .16 + e.HP * .41;
}
function toEquipLike(item, cls) {
	return {
		name: item.name,
		type: item.type,
		atk: num(item.atk),
		def: num(item.def),
		HP: num(item.HP),
		class: cls,
		bao: num(item.bao),
		pinji: num(item?.pinji ?? 0)
	};
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const najie = await getDataJSONParseByKey(keys.najie(userId));
	if (!najie) return;
	const player = await readPlayer(userId);
	if (!player) return;
	const base = await calcBaseThree(player);
	if (!base) {
		Send(Text("境界数据缺失，无法智能换装"));
		return false;
	}
	const equipment = await getDataJSONParseByKey(keys.equipment(userId));
	if (!equipment) {
		Send(Text("当前装备数据异常"));
		return false;
	}
	const bagList = Array.isArray(najie?.装备) ? najie?.装备 : [];
	for (const slot of [
		"武器",
		"护具",
		"法宝"
	]) {
		const current = equipment[slot];
		if (!current) continue;
		let bestScore = score(current, base);
		let best = null;
		for (const item of bagList) {
			if (item?.type !== slot) continue;
			if (!await foundthing(item.name)) continue;
			const sc = score(item, base);
			if (sc > bestScore) {
				bestScore = sc;
				best = item;
			}
		}
		if (best) {
			const defThing = await foundthing(best.name);
			if (defThing) {
				const equipArg = toEquipLike(best, defThing.class);
				await insteadEquipment(userId, equipArg);
			}
		}
	}
	const img = await getEquipmentImage(e);
	if (Buffer.isBuffer(img)) {
		Send(Image(img));
		return false;
	}
	Send(Text("图片加载失败"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };