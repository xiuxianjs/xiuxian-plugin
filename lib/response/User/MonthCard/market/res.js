import { getDataList } from "../../../../model/DataList.js";
import { checkUserMonthCardStatus } from "../../../../model/currency.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useMessage } from "alemonjs";

// src/response/User/MonthCard/market/res.ts
const regular = /^(#|＃|\/)?仙缘商店$/;
/**
* 展示仙缘商店列表与当前仙缘币余额
*/
const res = onResponse(selects, async (e) => {
	const [message] = useMessage(e);
	const monthMarketList = await getDataList("MonthMarket");
	const currency = (await checkUserMonthCardStatus(e.UserId))?.currency ?? 0;
	const lines = [];
	lines.push("【仙缘商店】");
	lines.push(`仙缘币余额：${currency}`);
	monthMarketList.forEach((item) => {
		lines.push(`${item.name}，${item.price}仙缘币`);
	});
	message.send(format(Text(lines.join("\n"))));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };