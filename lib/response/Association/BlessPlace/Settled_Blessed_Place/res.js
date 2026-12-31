import { __PATH, keys, keysByPath } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { getDataList } from "../../../../model/DataList.js";
import { existplayer, readPlayer } from "../../../../model/xiuxiandata.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import mw, { selects } from "../../../mw-captcha.js";
import { isKeys } from "../../../../model/utils/isKeys.js";
import { Text, useSend } from "alemonjs";

// src/response/Association/BlessPlace/Settled_Blessed_Place/res.ts
const regular = /^(#|＃|\/)?入驻洞天.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await readPlayer(userId);
	if (!player || !isKeys(player["宗门"], ["宗门名称", "职位"])) {
		Send(Text("你尚未加入宗门"));
		return false;
	}
	const playerGuild = player["宗门"];
	if (playerGuild.职位 !== "宗主") {
		Send(Text("只有宗主可以操作"));
		return false;
	}
	const assRaw = await getDataJSONParseByKey(keys.association(playerGuild.宗门名称));
	if (!assRaw || !isKeys(assRaw, [
		"宗门名称",
		"宗门驻地",
		"宗门建设等级",
		"大阵血量",
		"所有成员"
	])) {
		Send(Text("宗门数据不存在"));
		return false;
	}
	const ass = assRaw;
	const blessedName = e.MessageText.replace(/^(#|＃|\/)?入驻洞天/, "").trim();
	if (!blessedName) {
		Send(Text("请在指令后补充洞天名称"));
		return false;
	}
	const dongTan = (await getDataList("Bless"))?.find((i) => isKeys(i, ["name"]) && i.name === blessedName);
	if (!dongTan) {
		Send(Text("未找到该洞天"));
		return false;
	}
	if (ass.宗门驻地 === dongTan.name) {
		Send(Text("该洞天已是你宗门的驻地"));
		return false;
	}
	const guildNames = await keysByPath(__PATH.association);
	const assListRaw = (await Promise.all(guildNames.map((n) => getDataJSONParseByKey(keys.association(n))))).filter(Boolean);
	for (const other of assListRaw) {
		if (!other || !isKeys(other, [
			"power",
			"宗门名称",
			"宗门驻地",
			"宗门建设等级",
			"大阵血量",
			"所有成员"
		])) continue;
		const otherData = other;
		if (otherData.宗门名称 === ass.宗门名称) continue;
		if (otherData.宗门驻地 !== dongTan.name) continue;
		const attackMembers = Array.isArray(ass.所有成员) ? ass.所有成员 : [];
		const defendMembers = Array.isArray(otherData.所有成员) ? otherData.所有成员 : [];
		let attackPower = 0;
		for (const m of attackMembers) {
			const memberData = await readPlayer(m);
			if (memberData) {
				const val = Math.trunc(memberData.攻击 + memberData.血量上限 * .5);
				attackPower += val;
			}
		}
		let defendPower = 0;
		for (const m of defendMembers) {
			const memberData = await readPlayer(m);
			if (memberData) {
				const val = Math.trunc(memberData.防御 + memberData.血量上限 * .5);
				defendPower += val;
			}
		}
		const randA = Math.random();
		const randB = Math.random();
		if (randA > .75) attackPower = Math.trunc(attackPower * 1.1);
		else if (randA < .25) attackPower = Math.trunc(attackPower * .9);
		if (randB > .75) defendPower = Math.trunc(defendPower * 1.1);
		else if (randB < .25) defendPower = Math.trunc(defendPower * .9);
		const ass阵血 = Math.max(0, Number(ass.大阵血量 ?? 0));
		const other阵血 = Math.max(0, Number(otherData.大阵血量 ?? 0));
		const ass建设 = Math.max(0, Number(ass.宗门建设等级 ?? 0));
		const other建设 = Math.max(0, Number(otherData.宗门建设等级 ?? 0));
		attackPower += ass建设 * 100 + Math.trunc(ass阵血 / 2);
		defendPower += other建设 * 100 + other阵血;
		if (attackPower > defendPower) {
			otherData.宗门驻地 = ass.宗门驻地;
			ass.宗门驻地 = dongTan.name;
			ass.宗门建设等级 = other建设;
			otherData.宗门建设等级 = Math.max(0, other建设 - 10);
			otherData.大阵血量 = 0;
			await setDataJSONStringifyByKey(keys.association(ass.宗门名称), ass);
			await setDataJSONStringifyByKey(keys.association(otherData.宗门名称), otherData);
			Send(Text(`洞天被占据！${ass.宗门名称} 发动进攻 (战力${attackPower}) 攻破 ${otherData.宗门名称} (防御${defendPower})，夺取了 ${dongTan.name}`));
		} else {
			await setDataJSONStringifyByKey(keys.association(otherData.宗门名称), otherData);
			Send(Text(`${ass.宗门名称} 进攻 ${otherData.宗门名称} 失败 (进攻${attackPower} / 防御${defendPower})`));
		}
		return false;
	}
	ass.宗门驻地 = dongTan.name;
	ass.宗门建设等级 = 0;
	await setDataJSONStringifyByKey(keys.association(ass.宗门名称), ass);
	Send(Text(`入驻成功，${ass.宗门名称} 当前驻地为：${dongTan.name}`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };