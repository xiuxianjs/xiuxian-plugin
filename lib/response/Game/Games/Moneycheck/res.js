import { compulsoryToNumber } from "../../../../model/utils/number.js";
import { getRedisKey } from "../../../../model/keys.js";
import { redis } from "../../../../model/api.js";
import { readPlayer } from "../../../../model/xiuxiandata.js";
import "../../../../model/index.js";
import mw, { selects } from "../../../mw-captcha.js";
import { game } from "../game.js";
import { Text, useMessage } from "alemonjs";

// src/response/Game/Games/Moneycheck/res.ts
const regular = /^(#|＃|\/)?(取消)?(梭哈|投入)(\d+)?$/;
const res = onResponse(selects, async (e) => {
	const [message] = useMessage(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return false;
	const gameAction = await redis.get(getRedisKey(userId, "game_action"));
	if (!gameAction || +gameAction !== 1) return false;
	const onCencel = async () => {
		await redis.set(getRedisKey(userId, "last_game_time"), Date.now());
		await redis.del(getRedisKey(userId, "game_action"));
		game.yazhu[userId] = 0;
	};
	if (/取消/.test(e.MessageText)) {
		onCencel();
		message.send(format(Text("媚娘：某人看来是玩不起")));
		return;
	}
	const num = e.MessageText.replace(/#|＃|\/|取消|梭哈|投入/g, "");
	const money = 1e4;
	if (e.MessageText.includes("梭哈")) {
		if (player.灵石 < money) {
			message.send(format(Text("媚娘：灵石不足1w，无法梭哈\n>取消请发送【取消梭哈】或【取消投入】")));
			return;
		}
		game.yazhu[userId] = -1;
		game.game_key_user[userId] = true;
		message.send(format(Text("媚娘：梭哈完成,发送[大|小|1-6]")));
		return false;
	}
	const size = compulsoryToNumber(num);
	if (size < money) {
		message.send(format(Text(`媚娘：最低押注${money}灵石\n>取消请发送【取消梭哈】或【取消投入】`)));
		return false;
	}
	if (player.灵石 < size) {
		onCencel();
		message.send(format(Text("媚娘：你没那么多灵石")));
		return false;
	}
	game.yazhu[userId] = size;
	game.game_key_user[userId] = true;
	message.send(format(Text("媚娘：投入完成,发送[大|小|1-6]")));
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };