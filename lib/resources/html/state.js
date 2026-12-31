import Ranking from "./Ranking.js";
import React from "react";

// src/resources/html/state.tsx
const State = ({ Level_list = [] }) => {
	return /* @__PURE__ */ React.createElement(Ranking, {
		title: "#练气境界",
		values: Level_list.map((item, idx) => /* @__PURE__ */ React.createElement("div", {
			key: idx,
			className: "flex flex-col gap-2 w-full"
		}, /* @__PURE__ */ React.createElement("div", { className: "font-bold text-blue-200 text-lg" }, "境界：", item.level), /* @__PURE__ */ React.createElement("div", { className: "text-sm " }, "突破修为：", item.exp)))
	});
};

export { State as default };