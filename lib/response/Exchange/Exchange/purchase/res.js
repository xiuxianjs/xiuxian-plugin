import { compulsoryToNumber } from "../../../../model/utils/number.js";
import { keysLock } from "../../../../model/keys.js";
import { Go } from "../../../../model/common.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import { addCoin } from "../../../../model/economy.js";
import { addNajieThing } from "../../../../model/najie.js";
import { readExchange, writeExchange } from "../../../../model/trade.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { withLock } from "../../../../model/locks.js";
import { Text, useSend } from "alemonjs";

// src/response/Exchange/Exchange/purchase/res.ts
const regular = /^(#|＃|\/)?选购.*$/;
const byGoods = async ({ e, index, count }) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const Exchange = await readExchange();
	if (index >= Exchange.length) return;
	const goods = Exchange[index];
	if (!goods) {
		Send(Text("物品不存在"));
		return;
	}
	const thingqq = goods.qq;
	if (thingqq === userId) {
		Send(Text("自己买自己的东西？"));
		return;
	}
	const thingName = goods.thing.name;
	const thingClass = goods.thing.class;
	const thingCount = goods.amount;
	const thingPrice = goods.price;
	const pinji2 = goods.thing?.pinji2;
	if (count > thingCount) {
		Send(Text(`没有这么多【${thingName}】!`));
		return;
	}
	const money = count * thingPrice;
	const calculateTax = (totalPrice) => {
		const million = 1e6;
		const baseTaxRate = .03;
		if (totalPrice < million) return Math.floor(totalPrice * baseTaxRate);
		const taxRate = baseTaxRate * Math.ceil(totalPrice / million);
		if (taxRate > .45) return Math.floor(totalPrice * .45);
		return Math.floor(totalPrice * taxRate);
	};
	const tax = calculateTax(money);
	const sellerReceives = money - tax;
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("玩家信息不存在"));
		return;
	}
	if (player.灵石 >= money) {
		/**
		* 修复装备属性丢失问题：使用完整装备对象而非重新生成
		*
		* 问题描述：之前购买装备时只传递装备名称和品阶给addNajieThing函数，
		* 导致函数从数据表中查找基础装备模板，丢失了原装备的强化属性。
		*
		* 解决方案：
		* 1. 检查交易记录是否包含完整装备属性（新格式）
		* 2. 如果有完整属性，构造完整装备对象传递给addNajieThing
		* 3. 如果没有完整属性，使用原有逻辑保持向后兼容性
		*/
		if (thingClass && ["装备", "仙宠"].includes(thingClass)) {
			if (goods.thing.atk !== void 0 || goods.thing.def !== void 0 || goods.thing.HP !== void 0 || goods.thing.bao !== void 0) {
				const fullEquipment = {
					name: thingName,
					class: thingClass,
					pinji: pinji2,
					atk: goods.thing.atk,
					def: goods.thing.def,
					HP: goods.thing.HP,
					bao: goods.thing.bao,
					type: goods.thing.type,
					数量: count,
					出售价: goods.thing.出售价,
					id: goods.thing.id
				};
				await addNajieThing(userId, fullEquipment, thingClass, count);
			} else await addNajieThing(userId, thingName, thingClass, count, pinji2);
		} else await addNajieThing(userId, thingName, thingClass, count);
		await addCoin(userId, -money);
		await addCoin(thingqq, sellerReceives);
		Exchange[index].amount = Exchange[index].amount - count;
		await writeExchange(Exchange.filter((item) => item.amount > 0));
		let message = `${player.名号}在冲水堂购买了${count}个【${thingName}】！\n支付金额：${money}灵石`;
		if (tax > 0) message += `\n卖家获得：${sellerReceives}灵石（已扣除${tax}灵石税费）`;
		else message += `\n卖家获得：${sellerReceives}灵石`;
		Send(Text(message));
	} else Send(Text("醒醒，你没有那么多钱！"));
};
const executeBattleWithLock = async (props) => {
	const lockKey = keysLock.exchange(String(props.index));
	const result = await withLock(lockKey, async () => {
		await byGoods(props);
	}, {
		timeout: 3e4,
		retryDelay: 100,
		maxRetries: 5,
		enableRenewal: true,
		renewalInterval: 1e4
	});
	if (!result.success) {
		const Send = useSend(props.e);
		logger.error("Exchange purchase lock error:", result.error);
		Send(Text("操作失败，请稍后再试"));
	}
};
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	if (!await Go(e)) return false;
	const t = e.MessageText.replace(/^(#|＃|\/)?选购/, "").split("*");
	if (!/^[1-9]\d*$/.test(t[0])) {
		Send(Text(`请输入正确的编号,${t[0]}不是合法的数字`));
		return false;
	}
	const index = compulsoryToNumber(t[0], 1) - 1;
	const count = compulsoryToNumber(t[1], 1);
	executeBattleWithLock({
		e,
		index,
		count
	});
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };