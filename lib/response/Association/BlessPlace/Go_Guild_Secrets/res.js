import { getDataList } from "../../../../model/DataList.js";
import { getConfig as getConfig$1 } from "../../../../model/Config.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import { startAction } from "../../../../model/actionHelper.js";
import { keys } from "../../../../model/keys.js";
import { Go } from "../../../../model/common.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import { addCoin } from "../../../../model/economy.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { isKeys } from "../../../../model/utils/isKeys.js";
import { Text, useSend } from "alemonjs";

// src/response/Association/BlessPlace/Go_Guild_Secrets/res.ts
const regular = /^(#|＃|\/)?探索宗门秘境.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await Go(e)) return false;
	const player = await readPlayer(userId);
	if (!player || !isKeys(player["宗门"], ["宗门名称"])) {
		Send(Text("请先加入宗门"));
		return false;
	}
	const playerGuild = player["宗门"];
	const ass = await getDataJSONParseByKey(keys.association(playerGuild.宗门名称));
	if (!ass || !isKeys(ass, [
		"宗门名称",
		"宗门驻地",
		"灵石池",
		"power"
	])) {
		Send(Text("宗门数据不存在"));
		return false;
	}
	if (!ass.宗门驻地 || ass.宗门驻地 === 0) {
		Send(Text("你的宗门还没有驻地，不能探索秘境哦"));
		return false;
	}
	const didian = e.MessageText.replace(/^(#|＃|\/)?探索宗门秘境/, "").trim();
	if (!didian) {
		Send(Text("请在指令后面补充秘境名称"));
		return false;
	}
	const weizhi = (await getDataList("GuildSecrets"))?.find((item) => item.name === didian);
	if (!weizhi || !isKeys(weizhi, ["name", "Price"])) {
		Send(Text("未找到该宗门秘境"));
		return false;
	}
	const playerCoin = Number(player.灵石 ?? 0);
	const price = Number(weizhi.Price ?? 0);
	if (price <= 0) {
		Send(Text("秘境费用配置异常"));
		return false;
	}
	if (playerCoin < price) {
		Send(Text(`没有灵石寸步难行, 攒到${price}灵石才够哦~`));
		return false;
	}
	const guildGain = Math.trunc(price * .05);
	ass.灵石池 = Math.max(0, Number(ass.灵石池 ?? 0)) + guildGain;
	await setDataJSONStringifyByKey(keys.association(ass.宗门名称), ass);
	await addCoin(userId, -price);
	const minute = (await getConfig$1("xiuxian", "xiuxian"))?.CD?.secretplace;
	const time = typeof minute === "number" && minute > 0 ? minute : 10;
	const actionTime = 6e4 * time;
	startAction(userId, "历练", actionTime, {
		shutup: "1",
		working: "1",
		Place_action: "0",
		Place_actionplus: "1",
		power_up: "1",
		group_id: e.ChannelId,
		Place_address: weizhi,
		XF: ass.power
	});
	Send(Text(`开始探索 ${didian} 宗门秘境，${time} 分钟后归来! (扣除${price}灵石，上缴宗门${guildGain}灵石)`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };