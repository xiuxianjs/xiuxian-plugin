// src/config/xiuxian.ts
const CD = {
	association: 10080,
	joinassociation: 450,
	associationbattle: 1440,
	rob: 120,
	gambling: 10,
	couple: 360,
	garden: 3,
	level_up: 3,
	secretplace: 7,
	timeplace: 7,
	forbiddenarea: 7,
	reborn: 360,
	transfer: 240,
	honbao: 1,
	boss: 1,
	biwu: 1
};
const percentage = {
	cost: .05,
	Moneynumber: 1,
	punishment: .5
};
const size = { Money: 200 };
const switchConfig = {
	play: true,
	Moneynumber: true,
	couple: true,
	Xiuianplay_key: false
};
const biguan = {
	size: 10,
	time: 30,
	cycle: 24
};
const work = {
	size: 15,
	time: 15,
	cycle: 32
};
const Sign = { ticket: 1 };
const Auction = {
	interval: 3,
	openHour: 19,
	closeHour: 20
};
const SecretPlace = {
	one: .99,
	two: .6,
	three: .28
};
const najieNum = [
	5e4,
	1e5,
	2e5,
	5e5,
	1e6,
	2e6,
	5e6,
	1e7
];
const najiePrice = [
	0,
	5e4,
	1e5,
	5e5,
	5e5,
	1e6,
	3e6,
	6e6
];
const whitecrowd = [767253997];
const blackid = [123456];
const sw = {
	play: true,
	Moneynumber: true,
	couple: true,
	Xiuianplay_key: false
};
const systemConfig = {
	close_captcha: true,
	open_task: false,
	botId: "",
	close_proactive_message: true,
	open_give: true
};
/**
* 类型的任务：
*
* 1. 计算类：读取玩家的action进行计算，更新玩家数据，mojie、职业、玩家控制、秘境plus、秘境、神届、逃跑、仙届
* 2. 消息类：读取临时消息，处理后发送到群聊，消息
* 3. 清理类：清理过期数据，冲水堂、论坛、
* 4. 刷新类：一些特殊任务，拍卖行。商店刷新。
* 5. 排名类：天地榜
*
*/
const task = {
	TiandibangTask: "0 0 0 ? * 1",
	/**
	* **********
	*/
	ExchangeTask: "0 0 0/1 * * ?",
	ForumTask: "0 0/3 * * * ?",
	/**
	* **********
	* 存在订阅推送。
	* 25s一次
	*/
	PushMessageTask: "0/25 * * * * ?",
	/**
	* **********
	*/
	ActionsTask: "0 0/2 * * * ?",
	/**
	* **********
	*/
	ShopTask: "0 0 21 ? * 1,5",
	ShopGradetask: "0 59 20 * * ?",
	/**
	* **********
	* 存在订阅推送。
	*/
	AuctionofficialTask: "0 0/1 * * * ?"
};
const bossTime = {
	1: {
		start: {
			hour: 21,
			minute: 0,
			second: 0,
			millisecond: 0
		},
		end: {
			hour: 21,
			minute: 58,
			second: 0,
			millisecond: 0
		}
	},
	2: {
		start: {
			hour: 20,
			minute: 0,
			second: 0,
			millisecond: 0
		},
		end: {
			hour: 20,
			minute: 58,
			second: 0,
			millisecond: 0
		}
	}
};
var xiuxian_default = {
	CD,
	sw,
	systemConfig,
	percentage,
	size,
	switchConfig,
	biguan,
	work,
	Sign,
	Auction,
	SecretPlace,
	najie_num: najieNum,
	najie_price: najiePrice,
	whitecrowd,
	blackid,
	task,
	bossTime
};

export { xiuxian_default as default };