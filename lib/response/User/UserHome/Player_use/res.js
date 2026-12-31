import { readNajie, readPlayer } from "../../../../model/xiuxiandata.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { parseCommand, validateThing } from "./utils.js";
import { handleEquipment } from "./equipment.js";
import { handleConsume } from "./consume.js";
import { handleDanyao } from "./danyao.js";
import { handleStudy } from "./study.js";
import { Text, useMessage } from "alemonjs";

// src/response/User/UserHome/Player_use/res.ts
const regular = /^(#|＃|\/)?(装备|消耗|服用|学习)\s*\S+/;
const res = onResponse(selects, async (e) => {
	const userId = e.UserId;
	const [message] = useMessage(e);
	const player = await readPlayer(userId);
	if (!player) return;
	const najie = await readNajie(userId);
	if (!najie) return;
	const startCode = /装备|消耗|服用|学习/.exec(e.MessageText)?.[0];
	if (!startCode) return;
	const msg = e.MessageText.replace(/^(#|＃|\/)?(装备|消耗|服用|学习)/, "").trim();
	if (!msg) return;
	const parseResult = await parseCommand(msg, startCode, najie);
	if (!parseResult) {
		message.send(format(Text("装备代号输入有误!")));
		return;
	}
	const { thingName, quantity, pinji, thingExist, thingClass } = parseResult;
	if (!await validateThing(userId, thingName, thingClass, pinji, quantity, startCode)) {
		message.send(format(Text(`你没有【${thingName}】这样的【${thingClass}】`)));
		return;
	}
	switch (startCode) {
		case "装备":
			if (!await handleEquipment(userId, thingName, pinji, najie, e)) message.send(format(Text(`找不到可装备的 ${thingName}`)));
			break;
		case "服用":
			if (thingClass !== "丹药") return;
			await handleDanyao(userId, thingName, thingExist, player, quantity, message);
			break;
		case "消耗":
			await handleConsume(userId, thingName, thingExist, player, quantity, message, e);
			break;
		case "学习":
			await handleStudy(userId, thingName, message);
			break;
		default: message.send(format(Text("未知指令类型")));
	}
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };