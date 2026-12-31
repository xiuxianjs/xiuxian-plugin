import _lvy_asset_1_default from "../../_virtual/_lvy-asset_1.js";
import HTML from "./HTML.js";
import React from "react";

// src/resources/html/shitujifen.tsx
const Shitujifen = ({ name, jifen, commodities_list }) => {
	return /* @__PURE__ */ React.createElement(HTML, null, /* @__PURE__ */ React.createElement("div", {
		className: " bg-gradient-to-b from-blue-100 to-blue-300 flex flex-col items-center py-8",
		style: {
			backgroundImage: `url('${_lvy_asset_1_default}')`,
			backgroundSize: "cover"
		}
	}, /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-2xl mx-auto" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-xl shadow-lg bg-white p-6 mb-6 flex flex-col items-center" }, /* @__PURE__ */ React.createElement("div", { className: "text-2xl font-bold text-blue-700 mb-2" }, "师徒商店"), /* @__PURE__ */ React.createElement("div", { className: "text-base text-gray-600 mb-1" }, "购买指令：#师徒兑换+物品名"), /* @__PURE__ */ React.createElement("div", { className: "text-base text-green-600 mb-4" }, name, "的积分：", jifen), /* @__PURE__ */ React.createElement("div", { className: "w-full" }, commodities_list?.map((item, index) => /* @__PURE__ */ React.createElement("div", {
		key: index,
		className: "border rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition mb-4"
	}, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between mb-2" }, /* @__PURE__ */ React.createElement("span", { className: "font-bold text-blue-800 text-lg" }, "【", item.type, "】", item.name), /* @__PURE__ */ React.createElement("span", { className: "text-sm text-green-700" }, item.积分, "积分")), item.class === "装备" && /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2 mb-2" }, /* @__PURE__ */ React.createElement("span", { className: "inline-block bg-blue-200 text-blue-900 rounded px-2 py-1 text-xs font-semibold" }, "攻：", item.atk), /* @__PURE__ */ React.createElement("span", { className: "inline-block bg-green-200 text-green-900 rounded px-2 py-1 text-xs font-semibold" }, "防：", item.def), /* @__PURE__ */ React.createElement("span", { className: "inline-block bg-yellow-200 text-yellow-900 rounded px-2 py-1 text-xs font-semibold" }, "血：", item.HP), /* @__PURE__ */ React.createElement("span", { className: "inline-block bg-pink-200 text-pink-900 rounded px-2 py-1 text-xs font-semibold" }, "暴：", item.bao * 100, "%")), item.class === "丹药" && /* @__PURE__ */ React.createElement("div", { className: "text-sm text-gray-700 mb-2" }, "效果：", item.exp, item.xueqi), item.class === "功法" && /* @__PURE__ */ React.createElement("div", { className: "text-sm text-gray-700 mb-2" }, "修炼加成：", (item.修炼加成 * 100).toFixed(0), "%"), (item.class === "道具" || item.class === "草药") && /* @__PURE__ */ React.createElement("div", { className: "text-sm text-gray-700 mb-2" }, "描述：", item.desc))))))));
};

export { Shitujifen as default };