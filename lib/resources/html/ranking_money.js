import Ranking from "./Ranking.js";
import React from "react";

// src/resources/html/ranking_money.tsx
const RankingMoney = ({ user_id, nickname, lingshi, najie_lingshi, usr_paiming, allplayer }) => {
	return /* @__PURE__ */ React.createElement(Ranking, {
		user_id,
		messages: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "text-lg font-bold  tracking-wide" }, "账号: ", user_id), /* @__PURE__ */ React.createElement("div", { className: "text-xl " }, "道号: ", nickname), /* @__PURE__ */ React.createElement("div", { className: "text-xl " }, "灵石: ", lingshi), /* @__PURE__ */ React.createElement("div", { className: "text-xl " }, "纳戒灵石: ", najie_lingshi), /* @__PURE__ */ React.createElement("div", { className: "text-xl " }, "排名: 第", usr_paiming, "名")),
		title: "#灵榜",
		values: allplayer.map((item) => {
			return /* @__PURE__ */ React.createElement("div", {
				key: item.名次,
				className: "text-base"
			}, "[第", item.名次, "名] ", item.名号, " - 灵石财富: ", item.灵石);
		})
	});
};

export { RankingMoney as default };