import "../../../../model/index.js";
import { notUndAndNull } from "../../../../model/common.js";
import { existplayer, readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataList } from "../../../../model/DataList.js";
import { Text, useSend } from "alemonjs";

// src/response/Occupation/Occupation/zhuanzhi/res.ts
const regular = /^(#|＃|\/)?猎户转.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await readPlayer(userId);
	if (player.occupation !== "猎户") {
		Send(Text("你不是猎户,无法自选职业"));
		return false;
	}
	const occupation = e.MessageText.replace(/^(#|＃|\/)?猎户转/, "");
	const OccupationData = await getDataList("Occupation");
	if (!Array.isArray(OccupationData)) {
		Send(Text("职业数据获取错误"));
		return false;
	}
	const x = OccupationData.find((item) => item.name === occupation);
	if (!notUndAndNull(x)) {
		Send(Text(`没有[${occupation}]这项职业`));
		return false;
	}
	player.occupation = occupation;
	await writePlayer(userId, player);
	Send(Text(`恭喜${player.名号}转职为[${occupation}]`));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };