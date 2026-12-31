import "../../../../model/index.js";
import { existplayer, readPlayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import { addExp4 } from "../../../../model/xiuxian_m.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataList } from "../../../../model/DataList.js";
import { Text, useSend } from "alemonjs";

// src/response/Occupation/Occupation/lianqi/res.ts
const regular = /^(#|＃|\/)?打造.*(\*[0-9]*)?$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("玩家数据读取失败"));
		return false;
	}
	if (player.occupation !== "炼器师") {
		Send(Text("铜都不炼你还炼器？"));
		return false;
	}
	const raw = e.MessageText.replace(/^(#|＃|\/)?打造/, "").trim();
	if (!raw) {
		Send(Text("格式: 打造装备名*数量(可选)"));
		return false;
	}
	const t = raw.split("*");
	const equipment_name = t[0].trim();
	let count = 1;
	if (t[1]) {
		const n = Number(t[1]);
		if (Number.isFinite(n) && n > 1) count = Math.min(Math.trunc(n), 20);
	}
	const tuzhi = (await getDataList("Tuzhi")).find((it) => {
		return !!it && typeof it === "object" && it.name === equipment_name;
	});
	if (!tuzhi || typeof tuzhi.rate !== "number" || !Array.isArray(tuzhi.exp) || !Array.isArray(tuzhi.materials)) {
		Send(Text(`世界上没有[${equipment_name}]的图纸或配置不完整`));
		return false;
	}
	if (!Array.isArray(tuzhi.materials)) {
		Send(Text("图纸材料配置异常"));
		return false;
	}
	if (!Array.isArray(tuzhi.exp) || tuzhi.exp.length === 0) {
		Send(Text("图纸经验配置缺失"));
		return false;
	}
	let suc_rate = Number(tuzhi.rate) || 0;
	if (suc_rate < 0) suc_rate = 0;
	if (suc_rate > 1) suc_rate = 1;
	let occRate = 0;
	if (player.occupation_level > 0) {
		const occConf = (await getDataList("experience")).find((item) => item.id === player.occupation_level);
		if (occConf) {
			const base = Number(occConf.experience) || 0;
			occRate = Math.min(base / 1e4, 1) * .25;
		}
	}
	let extraMsg = "";
	if (player.occupation === "炼器师") {
		extraMsg += `你是炼器师，额外增加成功率${Math.floor(occRate * 100)}%(乘算)，`;
		suc_rate *= 1 + occRate;
		if (player.occupation_level >= 24) suc_rate = .8;
	}
	if (suc_rate > .95) suc_rate = .95;
	const expGainPer = tuzhi.exp[0];
	for (const m of tuzhi.materials) {
		const owned = await existNajieThing(userId, m.name, "材料");
		const need = m.amount * count;
		if (typeof owned !== "number" || owned < need) {
			Send(Text(`纳戒中拥有${m.name}×${owned || 0}，打造需要${need}份`));
			return false;
		}
	}
	let costMsg = "消耗";
	for (const m of tuzhi.materials) {
		const need = m.amount * count;
		costMsg += `${m.name}×${need}，`;
		await addNajieThing(userId, m.name, "材料", -need);
	}
	const pinjiName = [
		"劣",
		"普",
		"优",
		"精",
		"极",
		"绝",
		"顶"
	];
	let success = 0;
	const pinjiStat = {};
	for (let i = 0; i < count; i++) if (Math.random() <= suc_rate) {
		success++;
		const pinji = Math.trunc(Math.random() * 7);
		const pjName = pinjiName[pinji];
		pinjiStat[pjName] = (pinjiStat[pjName] || 0) + 1;
		await addNajieThing(userId, equipment_name, "装备", 1, pinji);
	}
	if (success === 0) {
		if (Math.random() < .5) Send(Text(`${costMsg}打造装备时不小心锤断了刃芯，打造失败！`));
		else Send(Text(`${costMsg}打造装备时没有把控好火候，烧毁了，打造失败！`));
		return false;
	}
	const totalExp = expGainPer * success;
	await addExp4(userId, totalExp);
	let pjSummary = Object.entries(pinjiStat).sort((a, b) => pinjiName.indexOf(b[0]) - pinjiName.indexOf(a[0])).map(([k, v]) => `${k}×${v}`).join("，");
	if (!pjSummary) pjSummary = "无";
	const msg = `${extraMsg}${costMsg}打造成功${success}/${count}件，获得${equipment_name}(${pjSummary})，炼器经验+${totalExp}`;
	Send(Text(msg));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };