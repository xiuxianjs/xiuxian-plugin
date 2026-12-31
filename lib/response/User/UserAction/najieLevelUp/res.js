import Config_default from "../../../../model/Config.js";
import "../../../../model/index.js";
import { Go } from "../../../../model/common.js";
import { existplayer, readNajie, readPlayer, writeNajie } from "../../../../model/xiuxiandata.js";
import { addCoin } from "../../../../model/economy.js";
import "../../../../model/api.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend } from "alemonjs";

// src/response/User/UserAction/najieLevelUp/res.ts
const regular = /^(#|＃|\/)?升级纳戒$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (!await Go(e)) return false;
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const najie = await readNajie(userId);
	const player = await readPlayer(userId);
	const cf = await Config_default.getConfig("xiuxian", "xiuxian");
	const najie_num = cf.najie_num;
	const najie_price = cf.najie_price;
	if (najie.等级 === najie_num.length) {
		Send(Text("你的纳戒已经是最高级的了"));
		return false;
	}
	if (player.灵石 < najie_price[najie.等级]) {
		Send(Text(`灵石不足,还需要准备${najie_price[najie.等级] - player.灵石}灵石`));
		return false;
	}
	await addCoin(userId, -najie_price[najie.等级]);
	najie.灵石上限 = najie_num[najie.等级];
	najie.等级 += 1;
	await writeNajie(userId, najie);
	Send(Text(`你的纳戒升级成功,花了${najie_price[najie.等级 - 1]}灵石,目前纳戒灵石存储上限为${najie.灵石上限},可以使用【#我的纳戒】来查看`));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };