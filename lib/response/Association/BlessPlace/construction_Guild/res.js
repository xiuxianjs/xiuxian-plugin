import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import mw, { selects } from "../../../mw-captcha.js";
import { isKeys } from "../../../../model/utils/isKeys.js";
import { Text, useSend } from "alemonjs";

// src/response/Association/BlessPlace/construction_Guild/res.ts
const regular = /^(#|＃|\/)?建设宗门$/;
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
	if (![
		"宗主",
		"副宗主",
		"长老"
	].includes(role)) {
		Send(Text("权限不足"));
		return false;
	}
	const assRaw = await getDataJSONParseByKey(keys.association(playerGuild.宗门名称));
	if (!assRaw || !isKeys(assRaw, [
		"宗门名称",
		"宗门驻地",
		"宗门建设等级",
		"灵石池"
	])) {
		Send(Text("宗门数据不存在"));
		return false;
	}
	const ass = assRaw;
	if (!ass.宗门驻地 || ass.宗门驻地 === 0) {
		Send(Text("你的宗门还没有驻地，无法建设宗门"));
		return false;
	}
	let level = Number(ass.宗门建设等级 ?? 0);
	if (level < 0) level = 0;
	ass.宗门建设等级 = level;
	const pool = Math.max(0, Number(ass.灵石池 ?? 0));
	ass.灵石池 = pool;
	const cost = Math.trunc(level * 1e4);
	if (pool < cost) {
		Send(Text(`宗门灵石池不足，还需[${cost}]灵石`));
		return false;
	}
	ass.灵石池 = pool - cost;
	const add = Math.trunc(Number(player.level_id ?? 0) / 7) + 1;
	ass.宗门建设等级 = level + add;
	await setDataJSONStringifyByKey(keys.association(ass.宗门名称), ass);
	await setDataJSONStringifyByKey(keys.player(userId), player);
	Send(Text(`成功消耗 宗门${cost}灵石 建设宗门，增加了${add}点建设度,当前宗门建设等级为${ass.宗门建设等级}`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };