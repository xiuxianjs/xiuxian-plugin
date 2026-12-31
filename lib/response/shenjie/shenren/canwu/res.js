import "../../../../model/index.js";
import { existplayer, readPlayer } from "../../../../model/xiuxiandata.js";
import { addNajieThing, existNajieThing } from "../../../../model/najie.js";
import { getDataList } from "../../../../model/DataList.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/shenjie/shenren/canwu/res.ts
const regular = /^(#|＃|\/)?参悟神石$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await readPlayer(userId);
	if (player.魔道值 > 0 || player.灵根.type !== "转生" && player.level_id < 42) {
		Send(Text("你尝试领悟神石,但是失败了"));
		return false;
	}
	const x = await existNajieThing(userId, "神石", "道具");
	if (!x) {
		Send(Text("你没有神石"));
		return false;
	}
	if (x < 8) {
		Send(Text("神石不足8个,当前神石数量" + x + "个"));
		return false;
	}
	await addNajieThing(userId, "神石", "道具", -8);
	const timeDanyaoData = await getDataList("TimeDanyao");
	const wuping_length = timeDanyaoData.length;
	const wuping = timeDanyaoData[Math.floor(Math.random() * wuping_length)];
	Send(Text("获得了" + wuping.name));
	await addNajieThing(userId, wuping.name, wuping.class, 1);
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };