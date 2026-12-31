import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { existplayer } from "../../../../model/xiuxiandata.js";
import { Harm, ifbaoji } from "../../../../model/battle.js";
import mw, { selects } from "../../../mw-captcha.js";
import { getDataJSONParseByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import { Text, useSend } from "alemonjs";

// src/response/pata/DSC/all_WorldBossBattle/res.ts
const regular = /^(#|＃|\/)?一键炼神魄$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	let xueqi = 0;
	let cengshu = 0;
	if (!await existplayer(userId)) return false;
	const player = await getDataJSONParseByKey(keys.player(userId));
	if (!player) return;
	while (player.当前血量 > 0) {
		const 神魄段数 = player.神魄段数;
		const Health = 1e5 * 神魄段数;
		const Attack = 25e4 * 神魄段数;
		const Defence = 2e5 * 神魄段数;
		let Reward = 1200 * 神魄段数;
		if (Reward > 4e5) Reward = 4e5;
		if (player.神魄段数 > 6e3) Reward = 0;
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
		let BattleFrame = 0;
		let _totalDamage = 0;
		const msg = [];
		let BOSSCurrentAttack = bosszt.isAngry ? Math.trunc(bosszt.Attack * 1.8) : bosszt.isWeak ? Math.trunc(bosszt.Attack * .7) : bosszt.Attack;
		let BOSSCurrentDefence = bosszt.isWeak ? Math.trunc(bosszt.Defence * .7) : bosszt.Defence;
		while (player.当前血量 > 0 && bosszt.Health > 0) {
			if (!(BattleFrame & 1)) {
				let playerToBOSSDamage = Harm(player.攻击, BOSSCurrentDefence) + Math.trunc(player.攻击 * player.灵根.法球倍率);
				const SuperAttack = player.暴击率 > 2 ? 1.5 : 1;
				msg.push(`第${Math.trunc(BattleFrame / 2) + 1}回合：`);
				if (BattleFrame === 0) {
					msg.push("你进入锻神池，开始了！");
					playerToBOSSDamage = 0;
				}
				playerToBOSSDamage = Math.trunc(playerToBOSSDamage * SuperAttack);
				bosszt.Health -= playerToBOSSDamage;
				_totalDamage += playerToBOSSDamage;
				if (bosszt.Health < 0) bosszt.Health = 0;
				msg.push(`${player.名号}${ifbaoji(SuperAttack)}消耗了${playerToBOSSDamage}，此段剩余${bosszt.Health}未炼化`);
			} else {
				const bOSSToPlayerDamage = Harm(BOSSCurrentAttack, Math.trunc(player.防御 * .1));
				player.当前血量 -= bOSSToPlayerDamage;
				if (bosszt.isAngry) bosszt.isAngry--;
				if (bosszt.isWeak) bosszt.isWeak--;
				if (!bosszt.isAngry && BOSSCurrentAttack > bosszt.Attack) BOSSCurrentAttack = bosszt.Attack;
				if (!bosszt.isWeak && BOSSCurrentDefence < bosszt.Defence) BOSSCurrentDefence = bosszt.Defence;
				if (player.当前血量 < 0) player.当前血量 = 0;
				msg.push(`${player.名号}损失血量${bOSSToPlayerDamage}，${player.名号}剩余血量${player.当前血量}`);
			}
			BattleFrame++;
		}
		if (bosszt.Health <= 0) {
			player.神魄段数 += 5;
			cengshu += 5;
			xueqi += Reward;
			player.当前血量 = player.血量上限;
		} else if (player.当前血量 <= 0) {
			player.当前血量 = 0;
			player.修为 -= Math.trunc(Reward * 2);
		}
	}
	player.血气 += xueqi;
	Send(Text([`\n恭喜你获得血气${xueqi},本次通过${cengshu}层,失去部分修为`].join("")));
	setDataJSONStringifyByKey(keys.player(userId), player);
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };