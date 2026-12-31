import { getRedisKey, keys } from "../../../../model/keys.js";
import Config_default from "../../../../model/Config.js";
import { redis } from "../../../../model/api.js";
import "../../../../model/index.js";
import { notUndAndNull } from "../../../../model/common.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import { addCoin } from "../../../../model/economy.js";
import mw, { selects } from "../../../mw-captcha.js";
import { openMoneySystem } from "../../../../model/money.js";
import { game } from "../game.js";
import { setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import { Text, useSend } from "alemonjs";

// src/response/Game/Games/Moneycheckguess/res.ts
const regular = /^(#|＃|\/)?((大|小)|([1-6]))$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return;
	const gameAction = await redis.get(getRedisKey(userId, "game_action"));
	if (gameAction && +gameAction !== 1) return false;
	if (isNaN(game.yazhu[userId])) return false;
	if (!game.game_key_user[userId] || !game.yazhu[userId]) {
		Send(Text("媚娘：公子，你还没投入呢\n>取消请发送【取消梭哈】或【取消投入】"));
		return false;
	}
	const es = e.MessageText.replace(/^(#|＃|\/)?/, "");
	if (es !== "大" && es !== "小" && ![
		1,
		2,
		3,
		4,
		5,
		6
	].includes(parseInt(es))) return false;
	const onClear = async () => {
		await redis.set(getRedisKey(userId, "last_game_time"), Date.now());
		await redis.del(getRedisKey(userId, "game_action"));
		game.yazhu[userId] = 0;
		game.game_key_user[userId] = false;
	};
	let isWin = false;
	let touzi = 0;
	const inputMoney = game.yazhu[userId] === -1 ? player.灵石 - 1 : game.yazhu[userId];
	if (inputMoney >= player.灵石) {
		onClear();
		Send(Text("媚娘：你这是要把裤衩都输光吗？"));
		return;
	}
	if (inputMoney < 1e4) {
		onClear();
		Send(Text("媚娘：你身上已不足1w灵石"));
		return;
	}
	function ensureNumber(v) {
		return typeof v === "number" ? v : parseInt(String(v || 0)) || 0;
	}
	if (/(大|小)/.test(es)) {
		const isBig = /大/.test(es);
		const { win, dice } = await openMoneySystem(isBig, inputMoney);
		isWin = win;
		touzi = dice;
		const x = (await Config_default.getConfig("xiuxian", "xiuxian")).percentage.Moneynumber;
		if (isWin) {
			const outMoney = Math.trunc(inputMoney * x);
			if (notUndAndNull(player.金银坊胜场)) {
				player.金银坊胜场 = ensureNumber(player.金银坊胜场) + 1;
				player.金银坊收入 = ensureNumber(player.金银坊收入) + ensureNumber(outMoney);
			} else {
				player.金银坊胜场 = 1;
				player.金银坊收入 = ensureNumber(outMoney);
			}
			await setDataJSONStringifyByKey(keys.player(userId), player);
			if (Math.random() < .05) {
				addCoin(userId, -9999);
				Send(Text(`骰子最终为 ${touzi} 你虽然猜对了，但是金银坊怀疑你出老千，准备打断你的腿的时候，你选择破财消灾。\n现在拥有灵石:${player.灵石 - 9999}`));
			} else {
				addCoin(userId, outMoney);
				Send(Text(`骰子最终为 ${touzi} 你猜对了！\n现在拥有灵石:${player.灵石 + outMoney}`));
			}
		} else {
			if (notUndAndNull(player.金银坊败场)) {
				player.金银坊败场 = ensureNumber(player.金银坊败场) + 1;
				player.金银坊支出 = ensureNumber(player.金银坊支出) + inputMoney;
			} else {
				player.金银坊败场 = 1;
				player.金银坊支出 = inputMoney;
			}
			await setDataJSONStringifyByKey(keys.player(userId), player);
			addCoin(userId, -inputMoney);
			const nowMoney = player.灵石 - inputMoney;
			const msg = [`骰子最终为 ${touzi} 你猜错了！\n现在拥有灵石:${nowMoney}`];
			if (nowMoney <= 1) msg.push("\n媚娘：没钱了也想跟老娘耍？\n你已经裤衩都输光了...快去赚钱吧！");
			Send(Text(msg.join("")));
		}
	} else {
		const inputNumber = parseInt(es);
		touzi = Math.floor(Math.random() * 6) + 1;
		isWin = inputNumber === touzi;
		if (isWin) {
			const outMoney = inputMoney * 5;
			if (notUndAndNull(player.金银坊胜场)) {
				player.金银坊胜场 = ensureNumber(player.金银坊胜场) + 1;
				player.金银坊收入 = ensureNumber(player.金银坊收入) + outMoney;
			} else {
				player.金银坊胜场 = 1;
				player.金银坊收入 = outMoney;
			}
			await setDataJSONStringifyByKey(keys.player(userId), player);
			addCoin(userId, outMoney);
			Send(Text(`骰子最终为 ${touzi}，你猜中了！获得${outMoney}灵石\n现在拥有灵石:${player.灵石 + outMoney}`));
		} else {
			if (notUndAndNull(player.金银坊败场)) {
				player.金银坊败场 = ensureNumber(player.金银坊败场) + 1;
				player.金银坊支出 = ensureNumber(player.金银坊支出) + inputMoney;
			} else {
				player.金银坊败场 = 1;
				player.金银坊支出 = inputMoney;
			}
			await setDataJSONStringifyByKey(keys.player(userId), player);
			addCoin(userId, -inputMoney);
			const nowMoney = player.灵石 - inputMoney;
			const msg = [`骰子最终为 ${touzi}，你猜错了！\n现在拥有灵石:${nowMoney}`];
			if (nowMoney <= 1) msg.push("\n媚娘：没钱了也想跟老娘耍？\n你已经裤衩都输光了...快去赚钱吧！");
			Send(Text(msg.join("")));
		}
	}
	onClear();
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };