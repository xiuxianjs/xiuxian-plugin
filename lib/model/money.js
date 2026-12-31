import { GAME_KEY } from "./keys.js";
import { getIoRedis } from "@alemonjs/db";
import { randomInt } from "crypto";

// src/model/money.ts
function buildRiskProfile(inputMoney) {
	return { forceLose: inputMoney > (Math.floor(Math.random() * 1e4) + 1e4) * 3e4 };
}
/**
* 骰子猜大小游戏（带简单风控）
* @param isBig 是否押大 (true:4~6)
* @param inputMoney 下注金额（正数）
*/
async function openMoneySystem(isBig, inputMoney) {
	inputMoney = Math.max(0, Math.trunc(inputMoney));
	const redis = getIoRedis();
	const totalMoneyRaw = await redis.get(GAME_KEY);
	const totalMoney = totalMoneyRaw ? Number(totalMoneyRaw) : 0;
	if (buildRiskProfile(inputMoney).forceLose) {
		const dice = isBig ? randomInt(1, 4) : randomInt(4, 7);
		await redis.set(GAME_KEY, String(totalMoney + inputMoney));
		return {
			win: false,
			dice
		};
	}
	const dice = randomInt(1, 7);
	const win = isBig && dice > 3 || !isBig && dice < 4;
	const next = totalMoney + (win ? -inputMoney : inputMoney);
	await redis.set(GAME_KEY, String(next));
	return {
		win,
		dice
	};
}
var money_default = { openMoneySystem };

export { money_default as default, openMoneySystem };