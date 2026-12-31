import { readPlayer, writePlayer } from "./xiuxiandata.js";
import { getDataList } from "./DataList.js";
import { LIB_MAP } from "../types/model.js";
import { keys } from "./keys.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "./DataControl.js";

// src/model/duanzaofu.ts
async function settripod(qq) {
	const tripod1 = await readTripod();
	if (await looktripod(qq) !== 1) {
		const newtripod = {
			qq,
			煅炉: 0,
			容纳量: 10,
			材料: [],
			数量: [],
			TIME: 0,
			时长: 3e4,
			状态: 0,
			预计时长: 0
		};
		tripod1.push(newtripod);
		await writeDuanlu(tripod1);
	}
	const player = await readPlayer(qq);
	if (!player) return "玩家数据获取失败";
	player.锻造天赋 = Math.floor(40 * Math.random() + 80);
	const a = await readAll("隐藏灵根");
	const candidate = a[Math.floor(Math.random() * a.length)];
	const isTalentInfo = (x) => !!x && typeof x === "object" && "type" in x && "name" in x;
	if (isTalentInfo(candidate)) player.隐藏灵根 = candidate;
	await writePlayer(qq, player);
	return `获得煅炉，天赋[${player.锻造天赋}],隐藏灵根为[${player.隐藏灵根?.name || "未知"}]`;
}
async function looktripod(qq) {
	const tripod = await readTripod();
	for (const item of tripod) if (qq === item.qq) return 1;
	return 0;
}
async function readMytripod(qq) {
	const tripod = await readTripod();
	for (const item of tripod) if (qq === item.qq) return item;
}
async function readTripod() {
	return await getDataJSONParseByKey(keys.duanlu("duanlu")) ?? [];
}
async function writeDuanlu(duanlu) {
	await setDataJSONStringifyByKey(keys.duanlu("duanlu"), duanlu);
}
function jiaozheng(value) {
	let size;
	if (typeof value === "string") {
		const n = Number(value);
		if (Number.isNaN(n)) return 1;
		size = n;
	} else if (typeof value === "number") size = value;
	else return 1;
	if (Number.isNaN(size) || !Number.isFinite(size)) return 1;
	size = Math.trunc(size);
	if (size < 1 || Number.isNaN(size)) return 1;
	return Number(size);
}
async function readThat(thingName, weizhi) {
	const key = LIB_MAP[weizhi];
	const arr = await getDataList(key);
	if (Array.isArray(arr)) {
		for (const item of arr) if (item && typeof item === "object" && "name" in item && item.name === thingName) return item;
	}
}
async function readAll(weizhi) {
	const key = LIB_MAP[weizhi];
	const arr = await getDataList(key);
	return Array.isArray(arr) ? arr : [];
}
function getxuanze(shuju, linggentype) {
	let i;
	const shuzu = [
		1,
		2,
		3,
		4,
		5
	];
	const wuxing = [
		"金",
		"木",
		"土",
		"水",
		"火",
		"金",
		"木",
		"土",
		"水",
		"火"
	];
	const b = [
		"金",
		"木",
		"土",
		"水",
		"火"
	];
	let a;
	const c = [];
	for (const item in shuzu) if (shuzu[item] === linggentype) {
		for (i = Number(item); i < Number(item) + 5; i++) for (const item1 of shuju) if (item1 === wuxing[i]) {
			a = item1;
			c.push(a);
		}
	}
	for (const item2 in b) if (b[item2] === a) return [c[0], shuzu[item2]];
	return false;
}
function mainyuansu(shuju) {
	const B = [
		"金",
		"木",
		"土",
		"水",
		"火"
	];
	for (const item in shuju) if (shuju[item] !== 0) return B[item];
}
function restraint(shuju, main) {
	const newshuzu = [];
	const shuju2 = [];
	const shuzu = [
		"金",
		"木",
		"土",
		"水",
		"火",
		"金",
		"木",
		"土",
		"水",
		"火"
	];
	for (const item in shuju) if (shuju[item] !== 0) {
		newshuzu.push(shuzu[item]);
		shuju2.push(shuju[item]);
	}
	let houzui = "";
	let jiaceng;
	for (const item in shuzu) {
		if (shuzu[item] === newshuzu[0] && shuzu[Number(item) + 1] === newshuzu[1] || shuzu[item] === newshuzu[1] && shuzu[Number(item) + 1] === newshuzu[0]) {
			houzui = `毁${main}灭灵`;
			jiaceng = .5;
			return [houzui, jiaceng];
		}
		if (shuzu[item] === newshuzu[0] && shuzu[Number(item) + 2] === newshuzu[1] || shuzu[item] === newshuzu[1] && shuzu[Number(item) + 2] === newshuzu[0]) {
			if (main === newshuzu[0]) {
				houzui = `神${main}相生`;
				jiaceng = .3;
				return [houzui, jiaceng];
			} else if (main === newshuzu[1]) {
				houzui = `供${main}相生`;
				jiaceng = .2;
				return [houzui, jiaceng];
			}
		}
	}
	houzui = `地${main}双生`;
	jiaceng = .08;
	return [houzui, jiaceng];
}
async function readIt() {
	return await getDataJSONParseByKey(keys.custom("custom")) ?? [];
}
async function readItTyped() {
	return (await getDataJSONParseByKey(keys.custom("custom")) ?? []).filter((r) => typeof r === "object" && r);
}

export { getxuanze, jiaozheng, looktripod, mainyuansu, readAll, readIt, readItTyped, readMytripod, readThat, readTripod, restraint, settripod, writeDuanlu };