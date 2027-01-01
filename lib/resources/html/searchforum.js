import HTML from "./HTML.js";
import _lvy_asset_2_default from "../../_virtual/_lvy-asset_2.js";
import { BackgroundImage } from "jsxp";
import React from "react";

// src/resources/html/searchforum.tsx
const SearchForum = ({ Forum, nowtime }) => {
	return /* @__PURE__ */ React.createElement(HTML, null, /* @__PURE__ */ React.createElement(BackgroundImage, {
		src: _lvy_asset_2_default,
		className: "bg-cover bg-gradient-to-b from-blue-100 to-blue-300 flex flex-col items-center py-8"
	}, /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-2xl mx-auto" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-xl shadow-lg bg-white/80 p-6 mb-6 flex flex-col items-center" }, /* @__PURE__ */ React.createElement("div", { className: "text-2xl font-bold text-blue-700 mb-2" }, "冒险家协会"), /* @__PURE__ */ React.createElement("div", { className: "text-base text-gray-600 mb-1" }, "向着仙府与神界,欢迎来到冒险家协会")), /* @__PURE__ */ React.createElement("div", { className: "space-y-6" }, Forum?.map((item, index) => /* @__PURE__ */ React.createElement("div", {
		key: index,
		className: "rounded-xl shadow bg-white/70 p-4 flex flex-col items-start"
	}, /* @__PURE__ */ React.createElement("div", { className: "font-semibold text-blue-800 text-lg mb-1" }, "物品：", item.thing.name, "【", item.pinji, "】"), /* @__PURE__ */ React.createElement("div", { className: "text-sm text-gray-700 mb-1" }, "No.", index + 1), /* @__PURE__ */ React.createElement("div", { className: "text-sm text-gray-700 mb-1" }, "类型：", item.thing.class), /* @__PURE__ */ React.createElement("div", { className: "text-sm text-gray-700 mb-1" }, "数量：", item.thingNumber), /* @__PURE__ */ React.createElement("div", { className: "text-sm text-green-700 mb-1" }, "金额：", item.thingJIAGE), item.end_time - nowtime > 0 && /* @__PURE__ */ React.createElement("div", { className: "text-sm text-red-600" }, "CD：", ((item.end_time - nowtime) / 6e4).toFixed(0), "分", ((item.end_time - nowtime) % 6e4 / 1e3).toFixed(0), "秒")))))));
};

export { SearchForum as default };