import { keys } from "../../../../model/keys.js";
import { getConfig as getConfig$1 } from "../../../../model/Config.js";
import "../../../../model/index.js";
import { shijianc } from "../../../../model/common.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import mw, { selects } from "../../../mw-captcha.js";
import { isKeys } from "../../../../model/utils/isKeys.js";
import { Text, useSend } from "alemonjs";

// src/response/Association/AssociationAdmin/Maintenance/res.ts
const regular = /^(#|＃|\/)?(宗门维护|维护宗门)$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await getDataJSONParseByKey(keys.player(userId));
	if (!player) return false;
	if (!isKeys(player["宗门"], ["宗门名称", "职位"])) {
		Send(Text("你尚未加入宗门"));
		return false;
	}
	const playerGuild = player["宗门"];
	const role = playerGuild.职位;
	if (role !== "宗主" && role !== "副宗主") {
		Send(Text("只有宗主、副宗主可以操作"));
		return false;
	}
	const ass = await getDataJSONParseByKey(keys.association(playerGuild.宗门名称));
	if (!ass || !isKeys(ass, [
		"宗门名称",
		"维护时间",
		"宗门等级",
		"灵石池"
	])) {
		Send(Text("宗门数据不存在"));
		return false;
	}
	const assData = ass;
	const nowTime = Date.now();
	const time = (await getConfig$1("xiuxian", "xiuxian")).CD.association;
	const lastMaintain = Number(assData.维护时间 ?? 0);
	const nextMaintainTs = lastMaintain + 6e4 * time;
	if (lastMaintain && lastMaintain > nowTime - 6048e5) {
		const nextmtTime = shijianc(nextMaintainTs);
		Send(Text(`当前无需维护,下次维护时间:${nextmtTime.Y}年${nextmtTime.M}月${nextmtTime.D}日${nextmtTime.h}时${nextmtTime.m}分${nextmtTime.s}秒`));
		return false;
	}
	const level = Number(assData.宗门等级 ?? 1);
	const pool = Number(assData.灵石池 ?? 0);
	const need = level * 5e4;
	if (pool < need) {
		Send(Text(`目前宗门维护需要${need}灵石,本宗门灵石池储量不足`));
		return false;
	}
	assData.灵石池 = pool - need;
	assData.维护时间 = nowTime;
	await setDataJSONStringifyByKey(keys.association(assData.宗门名称), assData);
	await setDataJSONStringifyByKey(keys.player(userId), player);
	const nextmtTime = shijianc(assData.维护时间 + 6e4 * time);
	Send(Text(`宗门维护成功,下次维护时间:${nextmtTime.Y}年${nextmtTime.M}月${nextmtTime.D}日${nextmtTime.h}时${nextmtTime.m}分${nextmtTime.s}秒`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };