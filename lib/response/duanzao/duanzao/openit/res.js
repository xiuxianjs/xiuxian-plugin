import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { readActionWithSuffix, stopActionWithSuffix } from "../../../../model/actionHelper.js";
import { setValue, userKey } from "../../../../model/utils/redisHelper.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { getxuanze, looktripod, mainyuansu, readAll, readThat, readTripod, restraint, writeDuanlu } from "../../../../model/duanzaofu.js";
import { addNajieThing } from "../../../../model/najie.js";
import { addExp4 } from "../../../../model/xiuxian_m.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import { keys } from "../../../../model/keys.js";
import { Text, useSend } from "alemonjs";

// src/response/duanzao/duanzao/openit/res.ts
const regular = /^(#|＃|\/)?开炉/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	if (await looktripod(userId) !== 1) {
		Send(Text("请先去#炼器师能力评测,再来锻造吧"));
		return false;
	}
	const player = await getDataJSONParseByKey(keys.player(userId));
	if (!player) return;
	if (player.occupation !== "炼器师") {
		Send(Text("切换到炼器师后再来吧,宝贝"));
		return false;
	}
	const newtripod = await readTripod();
	for (const item of newtripod) if (userId === item.qq) {
		if (item.TIME === 0) {
			Send(Text("煅炉里面空空如也,也许自己还没有启动它"));
			return false;
		}
		let xishu = 1;
		const newtime = Date.now() - item.TIME;
		if (newtime < 18e5) {
			Send(Text("炼制时间过短,无法获得装备,再等等吧"));
			return false;
		}
		if (!await readActionWithSuffix(userId, "action10")) {
			Send(Text("未开始锻造或未达到最短锻造时间"));
			return false;
		}
		let cailiao;
		const jiuwei = [
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0
		];
		for (const newitem in item.材料) {
			cailiao = await readThat(item.材料[newitem], "锻造材料");
			jiuwei[0] += cailiao.攻 * item.数量[newitem];
			jiuwei[1] += cailiao.防 * item.数量[newitem];
			jiuwei[2] += cailiao.血 * item.数量[newitem];
			jiuwei[3] += cailiao.暴 * item.数量[newitem];
			jiuwei[4] += cailiao.金 * item.数量[newitem];
			jiuwei[5] += cailiao.木 * item.数量[newitem];
			jiuwei[6] += cailiao.土 * item.数量[newitem];
			jiuwei[7] += cailiao.水 * item.数量[newitem];
			jiuwei[8] += cailiao.火 * item.数量[newitem];
		}
		const newrandom = Math.random();
		const xuanze = [
			"锻造武器",
			"锻造护具",
			"锻造宝物"
		];
		let weizhi;
		let wehizhi1;
		if (jiuwei[0] > jiuwei[1] * 2) {
			weizhi = xuanze[0];
			wehizhi1 = "武器";
		} else if (jiuwei[0] * 2 < jiuwei[1]) {
			weizhi = xuanze[1];
			wehizhi1 = "护具";
		} else if (newrandom > .8) {
			weizhi = xuanze[2];
			wehizhi1 = "法宝";
		} else if (jiuwei[0] > jiuwei[1]) {
			weizhi = xuanze[0];
			wehizhi1 = "武器";
		} else {
			weizhi = xuanze[1];
			wehizhi1 = "护具";
		}
		const list = await readAll(weizhi);
		const bizhi = [];
		for (let idx = 0; idx < list.length; idx++) {
			const eq = list[idx];
			bizhi[idx] = Math.abs(eq.atk - jiuwei[0] + eq.def - jiuwei[1] + eq.HP - jiuwei[2]);
		}
		let min = bizhi[0];
		let new1;
		for (const item3 in bizhi) if (min >= bizhi[item3]) {
			min = bizhi[item3];
			new1 = item3;
		}
		const wuqiname = list[new1].name;
		const overtime = (80 * (jiuwei[0] + jiuwei[1] + jiuwei[2]) + 10) * 1e3 * 60;
		const nowtime = Math.abs((overtime - newtime) / 1e3 / 60);
		if (nowtime < 2) xishu += .1;
		else if (nowtime > 8) xishu -= .1;
		else if (nowtime > 12) xishu -= .2;
		else xishu -= .25;
		let houzhui;
		let i;
		let qianzhui = 0;
		const wuwei = [
			jiuwei[4],
			jiuwei[5],
			jiuwei[6],
			jiuwei[7],
			jiuwei[8]
		];
		const wuxing = [
			"金",
			"木",
			"土",
			"水",
			"火"
		];
		let max = wuwei[0];
		let shuzu = [wuxing[0]];
		for (i = 0; i < wuwei.length; i++) {
			if (max < wuwei[i]) {
				max = wuwei[i];
				shuzu = [wuxing[i]];
			} else if (max === wuwei[i]) shuzu.push(wuxing[i]);
			if (wuwei[i] !== 0) qianzhui++;
		}
		const choose = await getxuanze(shuzu, player.隐藏灵根.type);
		const maxTuple = Array.isArray(choose) ? choose : ["无", 0];
		let fangyuxuejian = 0;
		if (qianzhui === 5) {
			houzhui = "五行杂灵";
			xishu += .1;
		} else if (qianzhui === 4) {
			houzhui = "四圣显化";
			xishu += .07;
		} else if (qianzhui === 3) {
			houzhui = "三灵共堂";
			xishu += .05;
		} else if (qianzhui === 2) {
			const shuzufu = restraint(wuwei, maxTuple[0]);
			houzhui = shuzufu[0];
			xishu += shuzufu[1];
			if (shuzufu[1] === .5) fangyuxuejian = .5;
		} else if (qianzhui === 1) {
			houzhui = "纯" + mainyuansu(wuwei);
			xishu += .15;
		}
		const newtime1 = Date.now() - Math.floor(Date.now() / 1e3) * 1e3;
		const sum = jiuwei[0] + jiuwei[1] + jiuwei[2];
		const zhuangbei = {
			id: maxTuple[1],
			name: wuqiname + "·" + houzhui + newtime1,
			class: "装备",
			type: wehizhi1,
			atk: Math.floor(jiuwei[0] * xishu * 1e3) / 1e3,
			def: Math.floor(jiuwei[1] * (xishu - fangyuxuejian) * 1e3) / 1e3,
			HP: Math.floor(jiuwei[2] * xishu * 1e3) / 1e3,
			bao: Math.floor(jiuwei[3] * 1e3) / 1e3,
			author_name: player.id,
			出售价: Math.floor(1e6 * sum)
		};
		await addNajieThing(userId, zhuangbei, "装备", 1);
		const v = player.隐藏灵根.控器 / (Math.abs(maxTuple[1] - player.隐藏灵根.type) + 5);
		const k = (player.锻造天赋 + 100) * v / 200 + 1;
		let z = Math.floor(sum * 1e3 * .7 * k + 200);
		if (sum >= .9) z += 2e3;
		else if (sum >= .7) z += 1e3;
		if (player.仙宠.type === "炼器") z = Math.floor(z * (1 + player.仙宠.等级 / 25 * .1));
		addExp4(userId, z);
		item.状态 = 0;
		item.TIME = 0;
		item.材料 = [];
		item.数量 = [];
		await writeDuanlu(newtripod);
		await stopActionWithSuffix(userId, "action10");
		await setValue(userKey(userId, "action10"), Date.now());
		Send(Text(`恭喜你获得了[${wuqiname}·${houzhui}],炼器经验增加了[${z}]`));
		return false;
	}
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };