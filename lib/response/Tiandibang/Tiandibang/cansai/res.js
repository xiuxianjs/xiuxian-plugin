import "../../../../model/index.js";
import { readTiandibang, writeTiandibang } from "../../../../model/tian.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataList } from "../../../../model/DataList.js";
import { createRankEntry } from "../../../../model/Tiandibang.js";
import { Text, useSend } from "alemonjs";

// src/response/Tiandibang/Tiandibang/cansai/res.ts
const regular = /^(#|＃|\/)?报名比赛/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return false;
	const tiandibang = await readTiandibang();
	if (tiandibang.findIndex((item) => item.qq === userId) !== -1) {
		Send(Text("你已经参赛了!"));
		return false;
	}
	const levelList = await getDataList("Level1");
	if (!levelList) return;
	const curLevel = levelList.find((item) => item.level_id === player.level_id);
	if (!curLevel) return;
	const playerA = createRankEntry(player, curLevel.level_id, userId);
	tiandibang.push(playerA);
	writeTiandibang(tiandibang);
	Send(Text("参赛成功!"));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };