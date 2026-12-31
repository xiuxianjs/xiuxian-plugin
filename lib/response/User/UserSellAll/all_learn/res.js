import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import { batchAddNajieThings } from "../../../../model/najie.js";
import { addConsFaByUser } from "../../../../model/xiuxian_m.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import { getDataList } from "../../../../model/DataList.js";
import { Text, useSend } from "alemonjs";

// src/response/User/UserSellAll/all_learn/res.ts
const regular = /^(#|＃|\/)?一键学习$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return;
	const najie = await getDataJSONParseByKey(keys.najie(userId));
	if (!najie || !Array.isArray(najie?.功法)) return;
	const max = player.level_id + player.Physique_id;
	if (player.学习的功法.length >= max) {
		Send(Text("您当前学习功法数量已达上限，请突破后再来"));
		return;
	}
	const gongfaDataList = await getDataList("Gongfa");
	const timeGongfaList = await getDataList("TimeGongfa");
	const allGongfaData = [...gongfaDataList, ...timeGongfaList];
	const unlearnedGongfa = najie.功法.filter((l) => !player.学习的功法.find((item) => item === l.name)).map((l) => {
		const gongfaData = allGongfaData.find((g) => g.name === l.name);
		return {
			name: l.name,
			加成: gongfaData?.修炼加成 ?? 0
		};
	}).sort((a, b) => b.加成 - a.加成);
	const canLearnCount = max - player.学习的功法.length;
	const names = unlearnedGongfa.slice(0, canLearnCount).map((g) => g.name);
	if (!names.length) {
		Send(Text("无新功法"));
		return;
	}
	batchAddNajieThings(userId, names.map((n) => ({
		name: n,
		count: -1,
		category: "功法"
	})));
	addConsFaByUser(userId, names);
	Send(Text(`你学会了${names.join("|")},可以在【#我的炼体】中查看`));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };