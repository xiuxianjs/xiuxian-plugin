import "../../../model/index.js";
import { readShop, writeShop } from "../../../model/shop.js";
import mw, { selects } from "../../mw-captcha.js";
import { getDataList } from "../../../model/DataList.js";
import { Text, useSend } from "alemonjs";

// src/response/Xijie/chongzhi/res.ts
const regular = /^(#|＃|\/)?重置.*$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (!e.IsMaster) return false;
	const didian = e.MessageText.replace(/^(#|＃|\/)?重置/, "").trim();
	if (!didian) {
		Send(Text("请在指令后填写要重置的商店名称"));
		return false;
	}
	let shop;
	try {
		shop = await readShop();
	} catch {
		const shopList = await getDataList("Shop");
		await writeShop(shopList);
		shop = await readShop();
	}
	const idx = shop.findIndex((s) => s.name === didian);
	if (idx === -1) return false;
	const slot = shop[idx];
	slot.state = 0;
	await writeShop(shop);
	Send(Text(`重置成功: ${didian}`));
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };