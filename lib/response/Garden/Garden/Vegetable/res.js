import { keys } from "../../../../model/keys.js";
import { redis } from "../../../../model/api.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import "../../../../model/index.js";
import { Text, useSend } from "alemonjs";

// src/response/Garden/Garden/Vegetable/res.ts
const regular = /^(#|＃|\/)?药园$/;
function cap(n, max) {
	return n > max ? max : n;
}
function toInt(v, d = 0) {
	const n = Number(v);
	return Number.isFinite(n) ? Math.trunc(n) : d;
}
function fmtRemain(ms) {
	if (ms <= 0) return "0天0小时0分钟";
	return `${Math.trunc(ms / 864e5)}天${Math.trunc(ms % 864e5 / 36e5)}小时${Math.trunc(ms % 36e5 / 6e4)}分钟`;
}
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await getDataJSONParseByKey(keys.player(userId));
	if (!player) return;
	if (!player?.宗门) return;
	const guildName = player?.宗门?.宗门名称;
	const ass = await getDataJSONParseByKey(keys.association(guildName));
	if (!ass) return;
	const garden = ass.药园;
	const guildLevel = toInt(ass.宗门等级, 1);
	if (garden?.药园等级 !== guildLevel) {
		ass.药园 = await createGarden(ass, guildName, userId, guildLevel);
		setDataJSONStringifyByKey(keys.association(guildName), ass);
		Send(Text("新建药园，种下了一棵草"));
	}
	const finalGarden = ass.药园 ?? {
		药园等级: 1,
		作物: []
	};
	const capacity = cap(guildLevel, 6);
	const msg = [
		`宗门名称: ${ass.宗门名称}`,
		`药园可栽种: ${capacity} 棵药草`,
		"药园药草如下:"
	];
	const now = Date.now();
	for (const crop of finalGarden.作物 || []) {
		if (!crop?.name) continue;
		if ([
			"天灵花",
			"皇草",
			"创世花"
		].includes(crop.name)) continue;
		const matureKey = `xiuxian:${guildName}${crop.name}`;
		const remainStr = fmtRemain(toInt(await redis.get(matureKey), now) - now);
		msg.push(`作物: ${crop.name}\n描述: ${crop.desc || ""}\n成长时间:${remainStr}`);
	}
	Send(Text(msg.join("\n")));
});
async function createGarden(ass, associationName, userId, level) {
	const now = Date.now();
	const cropTemplates = [
		{
			name: "凝血草",
			ts: 1,
			desc: "汲取了地脉灵气形成的草"
		},
		{
			name: "掣电树",
			ts: 2,
			desc: "汲取了地脉灵气的巨大藤蔓形成的草树。\n从树冠中源源不断释放出电力，隐隐有着雷光闪烁。\n5米内禁止玩火，雷火反应发生爆炸"
		},
		{
			name: "小吉祥草",
			ts: 3,
			desc: "小吉祥草的护佑，拥有抵御雷劫的力量"
		},
		{
			name: "大吉祥草",
			ts: 7,
			desc: "大吉祥草的护佑"
		},
		{
			name: "仙草",
			ts: 7,
			desc: "仙草"
		},
		{
			name: "龙火",
			ts: 7,
			desc: "龙火，不详"
		}
	];
	const count = {
		1: 1,
		2: 2,
		3: 3,
		4: 4,
		5: 5,
		6: 6,
		7: 6,
		8: 6,
		9: 6
	}[level] || 1;
	const crops = cropTemplates.slice(0, count).map((c) => ({
		...c,
		start_time: now,
		who_plant: userId
	}));
	const garden = {
		药园等级: level,
		作物: crops
	};
	for (const c of crops) {
		const matureAt = now + 864e5 * toInt(c.ts, 1);
		await redis.set(`xiuxian:${associationName}${c.name}`, matureAt);
	}
	return garden;
}
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };