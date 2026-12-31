import { keys } from "./keys.js";
import { getDataList } from "./DataList.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "./DataControl.js";
import { readDanyao } from "./danyao.js";
import { notUndAndNull } from "./common.js";
import { readPlayer } from "./xiuxiandata.js";

// src/model/xiuxian_m.ts
async function addExp4(usrid, exp = 0) {
	if (exp === 0 || isNaN(exp)) return;
	const experienceList = await getDataList("experience");
	if (exp === 0) return null;
	const player = await getDataJSONParseByKey(keys.player(usrid));
	if (!player) return null;
	const occupationTable = experienceList;
	let occExp = Number(player.occupation_exp ?? 0);
	let occLevel = Number(player.occupation_level ?? 0);
	occExp = occExp + exp;
	while (true) {
		const expRow = occupationTable.find((row) => row.id === occLevel);
		const nextRow = occupationTable.find((row) => row.id === occLevel + 1);
		if (!expRow || !nextRow || expRow.experience > occExp) break;
		occExp = occExp - expRow.experience;
		occLevel = occLevel + 1;
	}
	player.occupation_exp = occExp;
	player.occupation_level = occLevel;
	await setDataJSONStringifyByKey(keys.player(usrid), player);
}
async function addConFaByUser(usrid, gongfaName) {
	const player = await readPlayer(usrid);
	if (!player) return;
	if (!Array.isArray(player.学习的功法)) player.学习的功法 = [];
	player.学习的功法.push(gongfaName);
	await setDataJSONStringifyByKey(keys.player(usrid), player);
	playerEfficiency(usrid);
}
async function addConsFaByUser(usrid, gongfaNames) {
	const player = await readPlayer(usrid);
	if (!player) return;
	if (!Array.isArray(player.学习的功法)) player.学习的功法 = [];
	player.学习的功法.push(...gongfaNames);
	await setDataJSONStringifyByKey(keys.player(usrid), player);
	playerEfficiency(usrid);
}
async function addBagCoin(usrid, lingshi) {
	const delta = Math.trunc(Number(lingshi));
	if (delta === 0) return;
	if (delta === 0) return null;
	const obj = await getDataJSONParseByKey(keys.najie(usrid));
	if (!obj) return null;
	const next = (typeof obj["灵石"] === "number" ? obj["灵石"] : 0) + delta;
	if (next < 0) return null;
	obj["灵石"] = next;
	await setDataJSONStringifyByKey(keys.najie(usrid), obj);
}
async function playerEfficiency(userId) {
	const player = await getDataJSONParseByKey(keys.player(userId));
	if (!player) return null;
	let Assoc_efficiency;
	let linggen_efficiency = 0;
	let gongfa_efficiency = 0;
	let xianchong_efficiency = 0;
	if (!notUndAndNull(player.宗门)) Assoc_efficiency = 0;
	else {
		const ass = await getDataJSONParseByKey(keys.association(player.宗门.宗门名称));
		if (ass.宗门驻地 === 0) Assoc_efficiency = ass.宗门等级 * .05;
		else if (ass) {
			const dongTan = (await getDataList("Bless")).find((item) => item.name === ass.宗门驻地);
			try {
				Assoc_efficiency = ass.宗门等级 * .05 + dongTan.efficiency;
			} catch {
				Assoc_efficiency = ass.宗门等级 * .05 + .5;
			}
		}
	}
	linggen_efficiency = player.灵根.eff;
	label1: for (const i in player.学习的功法) {
		for (const j of ["Gongfa", "TimeGongfa"]) {
			const ifexist = (await getDataList(j)).find((item) => item.name === player.学习的功法[i]);
			if (ifexist) {
				gongfa_efficiency += ifexist.修炼加成;
				continue label1;
			}
		}
		player.学习的功法.splice(+i, 1);
	}
	if (player.仙宠.type === "修炼") xianchong_efficiency = player.仙宠.加成;
	const bgdan = (await readDanyao(userId)).biguanxl || 0;
	player.修炼效率提升 = linggen_efficiency + Assoc_efficiency + gongfa_efficiency + xianchong_efficiency + bgdan;
	await setDataJSONStringifyByKey(keys.player(userId), player);
}
var xiuxian_m_default = { playerEfficiency };

export { addBagCoin, addConFaByUser, addConsFaByUser, addExp4, xiuxian_m_default as default, playerEfficiency };