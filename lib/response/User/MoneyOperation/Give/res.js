import { redis } from "../../../../model/api.js";
import Config_default, { getAppConfig } from "../../../../model/Config.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { parseUnitNumber } from "../../../../model/utils/utilsx.js";
import { existplayer, readNajie } from "../../../../model/xiuxiandata.js";
import { addCoin } from "../../../../model/economy.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import { foundthing } from "../../../../model/cultivation.js";
import { getRedisKey, keys } from "../../../../model/keys.js";
import { getDataJSONParseByKey } from "../../../../model/DataControl.js";
import { Text, useMention, useSend } from "alemonjs";

// src/response/User/MoneyOperation/Give/res.ts
const regular = /^(#|＃|\/)?赠送/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (!getAppConfig()?.open_give) {
		Send(Text("该功能优化中……"));
		return false;
	}
	const A_qq = e.UserId;
	if (!await existplayer(A_qq)) return false;
	const [mention] = useMention(e);
	const res = await mention.findOne();
	const target = res?.data;
	if (!target || res.code !== 2e3) return false;
	const B_qq = target.UserId;
	if (!await existplayer(B_qq)) {
		Send(Text("此人尚未踏入仙途"));
		return false;
	}
	const playerA = await getDataJSONParseByKey(keys.player(A_qq));
	if (!playerA) return;
	const playerB = await getDataJSONParseByKey(keys.player(B_qq));
	if (!playerB) return;
	const cf = await Config_default.getConfig("xiuxian", "xiuxian");
	const msg = e.MessageText.replace(/^(#|＃|\/)?赠送/, "").trim();
	if (msg.startsWith("灵石")) {
		const value = msg.replace(/([\u4e00-\u9fa5])|(\*)/g, "");
		const lingshi = parseUnitNumber(value);
		if (lingshi <= 0) {
			Send(Text("数量需为正"));
			return false;
		}
		const cost = cf.percentage.cost;
		const lastlingshi = lingshi + Math.trunc(lingshi * cost);
		if (playerA.灵石 < lastlingshi) {
			Send(Text(`你身上似乎没有${lastlingshi}灵石`));
			return false;
		}
		const nowTime = Date.now();
		const lastgetbungStr = await redis.get(getRedisKey(A_qq, "last_getbung_time"));
		const lastgetbung_time = lastgetbungStr ? parseInt(lastgetbungStr, 10) : 0;
		const transferTimeout = Math.floor(cf.CD.transfer * 6e4);
		if (nowTime < lastgetbung_time + transferTimeout) {
			const remain = lastgetbung_time + transferTimeout - nowTime;
			const waittime_m = Math.trunc(remain / 6e4);
			const waittime_s = Math.trunc(remain % 6e4 / 1e3);
			Send(Text(`每${transferTimeout / 6e4}分钟赠送灵石一次，正在CD中，剩余cd: ${waittime_m}分${waittime_s}秒`));
			return false;
		}
		await addCoin(A_qq, -lastlingshi);
		await addCoin(B_qq, lingshi);
		Send(Text(`${playerB.名号} 获得了由 ${playerA.名号}赠送的${lingshi}灵石`));
		await redis.set(getRedisKey(A_qq, "last_getbung_time"), String(nowTime));
		return;
	}
	const code = msg.split("*");
	const thingName = code[0];
	if (!thingName) {
		Send(Text("未识别名称"));
		return false;
	}
	const pinjiStr = code.length === 3 ? code[1] : code.length === 2 && /[\u4e00-\u9fa5]/.test(code[1]) ? code[1] : void 0;
	const quantityStr = code.length === 3 ? code[2] : code.length === 2 ? /[\u4e00-\u9fa5]/.test(code[1]) ? void 0 : code[1] : void 0;
	const quantity = quantityStr ? parseUnitNumber(quantityStr) : 1;
	if (quantity <= 0) {
		Send(Text("数量需为正"));
		return false;
	}
	const najie = await readNajie(A_qq);
	const thingExist = await foundthing(thingName);
	if (!thingExist) {
		Send(Text(`这方世界没有[${thingName}]`));
		return false;
	}
	let thing_piji = pinjiStr ? {
		劣: 0,
		普: 1,
		优: 2,
		精: 3,
		极: 4,
		绝: 5,
		顶: 6
	}[pinjiStr] : void 0;
	let equ;
	const cls = thingExist.class;
	if (cls === "装备") {
		if (thing_piji !== void 0) equ = najie.装备.find((item) => item.name === thingName && item.pinji === thing_piji);
		else {
			equ = najie.装备.filter((item) => item.name === thingName).sort((a, b) => b.pinji - a.pinji)[0];
			thing_piji = equ?.pinji;
		}
	} else if (cls === "仙宠") equ = najie.仙宠.find((item) => item.name === thingName);
	if (!cls) {
		Send(Text("不支持赠送此类型物品"));
		return false;
	}
	const own = await existNajieThing(A_qq, thingName, cls, thing_piji);
	if (own === false || own < quantity) {
		Send(Text(`你还没有这么多[${thingName}]`));
		return false;
	}
	await addNajieThing(A_qq, thingName, cls, -quantity, thing_piji);
	if (cls === "装备" || cls === "仙宠") {
		if (!equ) {
			Send(Text("未找到可赠送的实例"));
			return false;
		}
		await addNajieThing(B_qq, equ, cls, quantity, thing_piji);
	} else await addNajieThing(B_qq, thingName, cls, quantity, thing_piji);
	Send(Text(`${playerB.名号} 获得了由 ${playerA.名号}赠送的[${thingName}]×${quantity}`));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };