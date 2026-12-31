import "../../../../model/index.js";
import { sleep } from "../../../../model/common.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import { addPet } from "../../../../model/pets.js";
import { getDataList } from "../../../../model/DataList.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/User/UserHome/sk/res.ts
const regular = /^(#|＃|\/)?抽(天地卡池|灵界卡池|凡界卡池)$/;
/**
* 抽卡池响应函数
* 职责：
* 1. 校验并消耗对应网具道具；
* 2. 按卡池类型从数据源抽取仙宠；
* 3. 修改：天地卡池改为使用“仙宠列表”作为更高阶卡池，其余保持“常驻仙宠”。
*/
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	let tianluoRandom;
	let thing = e.MessageText.replace(/^(#|＃|\/)?/, "");
	thing = thing.replace("抽", "");
	if (thing === "天地卡池") {
		if (!await existNajieThing(userId, "天罗地网", "道具")) {
			Send(Text("你没有【天罗地网】"));
			return false;
		}
		await addNajieThing(userId, "天罗地网", "道具", -1);
	} else if (thing === "灵界卡池") {
		if (!await existNajieThing(userId, "金丝仙网", "道具")) {
			Send(Text("你没有【金丝仙网】"));
			return false;
		}
		await addNajieThing(userId, "金丝仙网", "道具", -1);
	} else if (thing === "凡界卡池") {
		if (!await existNajieThing(userId, "银丝仙网", "道具")) {
			Send(Text("你没有【银丝仙网】"));
			return false;
		}
		await addNajieThing(userId, "银丝仙网", "道具", -1);
	}
	const poolData = thing === "天地卡池" ? await getDataList("Xianchon") : await getDataList("Changzhuxianchon");
	tianluoRandom = Math.floor(Math.random() * poolData.length);
	tianluoRandom = (Math.ceil((tianluoRandom + 1) / 5) - 1) * 5;
	Send(Text("一道金光从天而降"));
	await sleep(5e3);
	Send(Text("金光掉落在地上，走近一看是【" + poolData[tianluoRandom].品级 + "】" + poolData[tianluoRandom].name));
	await addPet(userId, poolData[tianluoRandom].name, 1);
	Send(Text("恭喜获得" + poolData[tianluoRandom].name));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };