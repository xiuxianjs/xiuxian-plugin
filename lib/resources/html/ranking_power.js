import Ranking from "./Ranking.js";
import React from "react";

// src/resources/html/ranking_power.tsx
/**
*
* @param param0
* @returns
*/
const RankingPower = ({ user_id, nickname, level, exp, usr_paiming, allplayer }) => {
	return /* @__PURE__ */ React.createElement(Ranking, {
		user_id,
		messages: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "text-lg font-bold  tracking-wide" }, "账号: ", user_id), /* @__PURE__ */ React.createElement("div", { className: "text-xl " }, "道号: ", nickname), /* @__PURE__ */ React.createElement("div", { className: "text-xl " }, "境界: ", level), /* @__PURE__ */ React.createElement("div", { className: "text-xl " }, "修为: ", exp), /* @__PURE__ */ React.createElement("div", { className: "text-xl " }, "排名: 第", usr_paiming, "名")),
		title: "#天榜",
		values: allplayer.map((item) => /* @__PURE__ */ React.createElement("div", {
			key: item.名次,
			className: "text-base"
		}, "[第", item.名次, "名] ", item.名号, " (", item.境界, ") - 修为: ", item.总修为))
	});
};

export { RankingPower as default };