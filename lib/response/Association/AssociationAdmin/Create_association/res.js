import { keys } from "../../../../model/keys.js";
import "../../../../model/index.js";
import { getDataList } from "../../../../model/DataList.js";
import { notUndAndNull, timestampToTime } from "../../../../model/common.js";
import { readPlayer, writePlayer } from "../../../../model/xiuxiandata.js";
import { setFileValue } from "../../../../model/cultivation.js";
import { existDataByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import mw, { selects } from "../../../mw-captcha.js";
import { Text, useSend, useSubscribe } from "alemonjs";

// src/response/Association/AssociationAdmin/Create_association/res.ts
const regular = /^(#|＃|\/)?开宗立派$/;
const res = onResponse(selects, async (e) => {
	const Send = useSend(e);
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return false;
	const levelItem = (await getDataList("Level1")).find((item) => item.level_id === player.level_id);
	if (!levelItem) {
		Send(Text("等级数据异常"));
		return false;
	}
	if (levelItem.level_id < 22) {
		Send(Text("修为达到化神再来吧"));
		return false;
	}
	if (notUndAndNull(player.宗门)) {
		Send(Text("已经有宗门了"));
		return false;
	}
	if (player.灵石 < 1e4) {
		Send(Text("开宗立派是需要本钱的,攒到一万灵石再来吧"));
		return false;
	}
	Send(Text("请发送宗门名字,一旦设立,无法再改,请慎重取名,(宗门名字最多6个中文字符)\n想改变主意请回复:【取消】"));
	const [subscribe] = useSubscribe(e, selects);
	const sub = subscribe.mount(async (event, next) => {
		const associationName = event.MessageText;
		if (/^(#|＃|\/)?取消$/.test(associationName)) {
			Send(Text("已取消创建宗门"));
			clearTimeout(timeout);
			return;
		}
		if (!/^[\u4e00-\u9fa5]+$/.test(associationName)) {
			Send(Text("宗门名字只能使用中文,请重新输入:\n想改变主意请回复:【取消】"));
			next();
			return;
		}
		if (associationName.length > 6) {
			Send(Text("宗门名字最多只能设置6个字符,请重新输入:\n想改变主意请回复:【取消】"));
			next();
			return;
		}
		if (await existDataByKey(keys.association(associationName))) {
			Send(Text("该宗门已经存在,请重新输入:\n想改变主意请回复:【取消】"));
			next();
			return;
		}
		clearTimeout(timeout);
		const nowTime = (/* @__PURE__ */ new Date()).getTime();
		const date = timestampToTime(nowTime);
		const player = await readPlayer(userId);
		if (!player) {
			Send(Text("玩家数据异常"));
			return;
		}
		player.宗门 = {
			宗门名称: associationName,
			职位: "宗主",
			time: [date, nowTime]
		};
		await writePlayer(userId, player);
		await newAssociation(associationName, userId, e);
		await setFileValue(userId, -1e4, "灵石");
		Send(Text("宗门创建成功"));
	}, ["UserId"]);
	const timeout = setTimeout(() => {
		try {
			subscribe.cancel(sub);
			Send(Text("创建宗门超时,已取消"));
		} catch (e) {
			logger.error("取消订阅失败", e);
		}
	}, 6e4);
});
async function newAssociation(name, holderId, e) {
	const userId = e.UserId;
	const player = await readPlayer(userId);
	if (!player) return;
	const levelItem = (await getDataList("Level1")).find((item) => item.level_id === player.level_id);
	if (!levelItem) return;
	const isHigh = levelItem.level_id > 41;
	const x = isHigh ? 1 : 0;
	const xian = isHigh ? 10 : 1;
	const dj = isHigh ? 42 : 1;
	const nowTime = (/* @__PURE__ */ new Date()).getTime();
	const Association = {
		宗门名称: name,
		宗门等级: 1,
		创立时间: [timestampToTime(nowTime), nowTime],
		灵石池: 0,
		宗门驻地: 0,
		宗门建设等级: 0,
		宗门神兽: 0,
		宗主: holderId,
		副宗主: [],
		长老: [],
		内门弟子: [],
		外门弟子: [],
		所有成员: [holderId],
		药园: {
			药园等级: 1,
			作物: [{
				name: "凝血草",
				start_time: nowTime,
				who_plant: holderId
			}]
		},
		维护时间: nowTime,
		大阵血量: 114514 * xian,
		最低加入境界: dj,
		power: x
	};
	await setDataJSONStringifyByKey(keys.association(name), Association);
}
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };