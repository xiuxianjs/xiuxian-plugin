import { redis } from "../../../../model/api.js";
import { getRedisKey, keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { existplayer, readPlayer } from "../../../../model/xiuxiandata.js";
import { Harm, ifbaoji } from "../../../../model/battle.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import { Text, useSend } from "alemonjs";

// src/response/pata/tzzyt/WorldBossBattle/res.ts
const regular = /^(#|＃|\/)?挑战镇妖塔$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	if (!await existplayer(userId)) return false;
	const player = await readPlayer(userId);
	if (!player) {
		Send(Text("玩家数据读取失败"));
		return false;
	}
	const currentLayer = Number(player.镇妖塔层数) || 0;
	if (currentLayer > 6e3) {
		Send(Text("已达到上限"));
		return false;
	}
	const equipmentRaw = await getDataJSONParseByKey(keys.equipment(userId));
	if (!equipmentRaw) return false;
	const equipNeed = [
		"武器",
		"护具",
		"法宝"
	];
	const safeNum = (v) => {
		const n = Number(v);
		return Number.isFinite(n) ? n : 0;
	};
	for (const k of equipNeed) {
		const eq = equipmentRaw?.[k];
		const atk = safeNum(eq?.atk);
		const def = safeNum(eq?.def);
		const hp = safeNum(eq?.HP);
		if (atk < 10 && def < 10 && hp < 10) {
			Send(Text("请更换其他固定数值装备爬塔"));
			return false;
		}
	}
	const Health = 5e4 * currentLayer + 1e4;
	const Attack = 22e3 * currentLayer + 1e4;
	const Defence = 36e3 * currentLayer + 1e4;
	let Reward;
	if (currentLayer < 100) Reward = 260 * currentLayer + 100;
	else if (currentLayer < 200) Reward = 360 * currentLayer + 1e3;
	else Reward = 700 * currentLayer + 1e3;
	if (Reward > 4e5) Reward = 4e5;
	if (Reward < 0) Reward = 0;
	const bosszt = {
		Health,
		OriginHealth: Health,
		isAngry: 0,
		isWeak: 0,
		Attack,
		Defence,
		KilledTime: -1,
		Reward
	};
	const now = Date.now();
	const cdKey = getRedisKey(String(userId), "zyt_cd");
	const last_time_raw = await redis.get(cdKey);
	const lastNum = Number(last_time_raw);
	const cdMs = 12e4;
	if (Number.isFinite(lastNum) && now < lastNum + cdMs) {
		const left = lastNum + cdMs - now;
		const m = Math.trunc(left / 6e4);
		const s = Math.trunc(left % 6e4 / 1e3);
		Send(Text(`正在CD中，剩余cd: ${m}分 ${s}秒`));
		return false;
	}
	let BattleFrame = 0;
	const msg = [];
	const BOSSCurrentAttack = bosszt.Attack;
	const BOSSCurrentDefence = bosszt.Defence;
	while (player.当前血量 > 0 && bosszt.Health > 0) {
		const Random = Math.random();
		if (!(BattleFrame & 1)) {
			let playerDamage = Harm(Number(player.攻击) || 0, BOSSCurrentDefence) + Math.trunc((Number(player.攻击) || 0) * (Number(player.灵根?.法球倍率) || 0));
			const critChance = Number(player.暴击率) || 0;
			const critMul = Math.random() < critChance ? 1.5 : 1;
			msg.push(`第${Math.trunc(BattleFrame / 2) + 1}回合：`);
			if (Random > .5 && BattleFrame === 0) {
				msg.push("你的进攻被反手了！");
				playerDamage = Math.trunc(playerDamage * .3);
			} else if (Random > .94) {
				msg.push("你的攻击被破解了");
				playerDamage = Math.trunc(playerDamage * 6);
			} else if (Random > .9) {
				msg.push("你的攻击被挡了一部分");
				playerDamage = Math.trunc(playerDamage * .8);
			} else if (Random < .1) {
				msg.push("你抓到了未知妖物的破绽");
				playerDamage = Math.trunc(playerDamage * 1.2);
			}
			playerDamage = Math.trunc(playerDamage * critMul + Math.random() * 100);
			bosszt.Health -= playerDamage;
			if (bosszt.Health < 0) bosszt.Health = 0;
			msg.push(`${player.名号}${ifbaoji(critMul)}造成伤害${playerDamage}，未知妖物剩余血量${bosszt.Health}`);
		} else {
			let bossDamage = Harm(BOSSCurrentAttack, Math.trunc((Number(player.防御) || 0) * .1));
			if (Random > .94) {
				msg.push("未知妖物的攻击被你破解了");
				bossDamage = Math.trunc(bossDamage * .6);
			} else if (Random > .9) {
				msg.push("未知妖物的攻击被你挡了一部分");
				bossDamage = Math.trunc(bossDamage * .8);
			} else if (Random < .1) {
				msg.push("未知妖物抓到了你的破绽");
				bossDamage = Math.trunc(bossDamage * 1.2);
			}
			player.当前血量 = (Number(player.当前血量) || 0) - bossDamage;
			if (player.当前血量 < 0) player.当前血量 = 0;
			msg.push(`未知妖物攻击了${player.名号}，造成伤害${bossDamage}，${player.名号}剩余血量${player.当前血量}`);
		}
		BattleFrame++;
	}
	if (msg.length > 30) {
		msg.length = 30;
		Send(Text(msg.join("\n")));
		Send(Text("战斗过长，仅展示部分内容"));
	} else Send(Text(msg.join("\n")));
	await redis.set(cdKey, now);
	if (bosszt.Health <= 0) {
		player.镇妖塔层数 = currentLayer + 5;
		player.灵石 = (Number(player.灵石) || 0) + Reward;
		player.当前血量 = (Number(player.当前血量) || 0) + Reward * 21;
		Send(Text(`\n恭喜通过此层镇妖塔，层数+5！增加灵石${Reward} 回复血量${Reward * 21}`));
	} else if (player.当前血量 <= 0) {
		const lose = Math.trunc(Reward * 2);
		player.灵石 = Math.max(0, (Number(player.灵石) || 0) - lose);
		Send(Text(`\n你未能通过此层镇妖塔！灵石-${lose}`));
	}
	setDataJSONStringifyByKey(keys.player(userId), player);
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };