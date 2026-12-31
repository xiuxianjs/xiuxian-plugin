import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { notUndAndNull } from "../../../../model/common.js";
import { writePlayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import { petGrade, petLevel } from "../../../../model/pets.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import { getDataList } from "../../../../model/DataList.js";
import { Text, useSend } from "alemonjs";

// src/response/Pokemon/Pokemon/Advanced/res.ts
const regular = /^(#|＃|\/)?进阶仙宠$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await getDataJSONParseByKey(keys.player(userId));
	if (!player) return false;
	if (!notUndAndNull(player.仙宠)) {
		Send(Text("你没有仙宠"));
		return false;
	}
	const currentIndex = petGrade.findIndex((l) => l === player.仙宠.品级);
	if (currentIndex === petGrade.length - 1) {
		Send(Text("[" + player.仙宠.name + "]已达到最高品级"));
		return false;
	}
	const name = Math.max(currentIndex + 1, 1) + "级仙石";
	if (!await existNajieThing(userId, name, "道具")) {
		Send(Text(`你没有[${name}]`));
		return false;
	}
	const playerLevel = player.仙宠.等级;
	const lastJiachen = player.仙宠.加成;
	if (playerLevel === petLevel[currentIndex]) {
		const thing = (await getDataList("Xianchon")).find((item) => item.id === player.仙宠.id + 1);
		if (!thing) {
			Send(Text("仙宠不存在"));
			return;
		}
		player.仙宠 = thing;
		player.仙宠.等级 = playerLevel;
		player.仙宠.加成 = lastJiachen;
		await addNajieThing(userId, name, "道具", -1);
		await writePlayer(userId, player);
		Send(Text("恭喜进阶【" + player.仙宠.name + "】成功"));
	} else {
		const need = Number(petLevel[currentIndex]) - Number(playerLevel);
		Send(Text("仙宠的灵泉集韵不足,还需要【" + need + "】级方可进阶"));
		return false;
	}
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };