import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Go, notUndAndNull } from "../../../../model/common.js";
import { existplayer, readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import { getDataList } from "../../../../model/DataList.js";
import { setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import { Text, useSend } from "alemonjs";

// src/response/Occupation/Occupation/chose_occupation/res.ts
const regular = /^(#|＃|\/)?转职.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await Go(e)) return false;
	if (!await existplayer(userId)) return false;
	const occupation = e.MessageText.replace(/^(#|＃|\/)?转职/, "").trim();
	if (!occupation) {
		Send(Text("格式: 转职职业名"));
		return false;
	}
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("玩家数据读取失败"));
		return false;
	}
	const player_occupation = String(player.occupation || "");
	const targetOcc = (await getDataList("Occupation")).find((o) => o.name === occupation);
	if (!notUndAndNull(targetOcc)) {
		Send(Text(`没有[${occupation}]这项职业`));
		return false;
	}
	const levelRow = (await getDataList("Level1")).find((item) => item.level_id === player.level_id);
	if ((levelRow ? levelRow.level_id : 0) < 17 && occupation === "采矿师") {
		Send(Text("包工头:就你这小身板还来挖矿？再去修炼几年吧"));
		return false;
	}
	const thingName = occupation + "转职凭证";
	const thingClass = "道具";
	const thing_quantity = await existNajieThing(userId, thingName, thingClass);
	if (!thing_quantity || thing_quantity <= 0) {
		Send(Text(`你没有【${thingName}】`));
		return false;
	}
	if (player_occupation === occupation) {
		Send(Text(`你已经是[${player_occupation}]了，可使用[职业转化凭证]重新转职`));
		return false;
	}
	await addNajieThing(userId, thingName, thingClass, -1);
	if (!player_occupation || player_occupation.length === 0) {
		player.occupation = occupation;
		player.occupation_level = 1;
		player.occupation_exp = 0;
		await writePlayer(userId, player);
		Send(Text(`恭喜${player.名号}转职为[${occupation}]`));
		return false;
	}
	const fuzhi = {
		职业名: player_occupation,
		职业经验: Number(player.occupation_exp) || 0,
		职业等级: Number(player.occupation_level) || 1
	};
	await setDataJSONStringifyByKey(keys.fuzhi(userId), fuzhi);
	player.occupation = occupation;
	player.occupation_level = 1;
	player.occupation_exp = 0;
	await writePlayer(userId, player);
	Send(Text(`恭喜${player.名号}转职为[${occupation}], 你的副职为${fuzhi.职业名}`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };