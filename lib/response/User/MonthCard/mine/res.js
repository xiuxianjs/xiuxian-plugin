import { getAvatar } from "../../../../model/utils/utilsx.js";
import { checkUserMonthCardStatus, isUserMonthCardByMothData } from "../../../../model/currency.js";
import { getMonthCard } from "../../../../model/image.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Image, Text, useMessage } from "alemonjs";

// src/response/User/MonthCard/mine/res.ts
const regular = /^(#|＃|\/)?我的权益$/;
const res = onResponse(selects, async (e) => {
	const [message] = useMessage(e);
	const data = await checkUserMonthCardStatus(e.UserId);
	const isMonth = isUserMonthCardByMothData(data);
	const img = await getMonthCard(e.UserId, {
		isMonth,
		avatar: getAvatar(e.UserId),
		data
	});
	if (!img) return;
	if (Buffer.isBuffer(img)) {
		message.send(format(Image(img)));
		return false;
	}
	message.send(format(Text("图片加载失败")));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };