import _lvy_asset_0_default from "../../_virtual/_lvy-asset_0.js";
import HTML from "./HTML.js";
import { BackgroundImage } from "jsxp";
import React from "react";

// src/resources/html/time_place.tsx
const TimePlace = ({ didian_list }) => {
	return /* @__PURE__ */ React.createElement(HTML, null, /* @__PURE__ */ React.createElement(BackgroundImage, {
		src: _lvy_asset_0_default,
		className: "bg-cover bg-gradient-to-b from-blue-100 to-blue-300 flex flex-col items-center py-8"
	}, /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-2xl mx-auto" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-xl shadow-lg bg-white p-6 mb-6 flex flex-col items-center" }, /* @__PURE__ */ React.createElement("div", { className: "text-2xl font-bold text-blue-700 mb-2" }, "仙府"), /* @__PURE__ */ React.createElement("div", { className: "text-base text-gray-600 mb-4" }, "指令：#探索仙府"), didian_list?.map((item, index) => /* @__PURE__ */ React.createElement("div", {
		key: index,
		className: "border rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition mb-4 w-full"
	}, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between mb-2" }, /* @__PURE__ */ React.createElement("span", { className: "font-bold text-blue-800 text-lg" }, "【", item.Grade, "】", item.name), /* @__PURE__ */ React.createElement("span", { className: "text-sm text-green-700" }, item.Price, "灵石")), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-gray-700" }, "低级奖励："), /* @__PURE__ */ React.createElement("span", { className: "flex flex-wrap gap-2 ml-2" }, item.one?.map((thing, idx) => /* @__PURE__ */ React.createElement("span", {
		key: idx,
		className: "inline-block bg-blue-200 text-blue-900 rounded px-2 py-1 text-xs font-semibold"
	}, thing.name)))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-gray-700" }, "中级奖励："), /* @__PURE__ */ React.createElement("span", { className: "flex flex-wrap gap-2 ml-2" }, item.two?.map((thing, idx) => /* @__PURE__ */ React.createElement("span", {
		key: idx,
		className: "inline-block bg-green-200 text-green-900 rounded px-2 py-1 text-xs font-semibold"
	}, thing.name)))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-gray-700" }, "高级奖励："), /* @__PURE__ */ React.createElement("span", { className: "flex flex-wrap gap-2 ml-2" }, item.three?.map((thing, idx) => /* @__PURE__ */ React.createElement("span", {
		key: idx,
		className: "inline-block bg-yellow-200 text-yellow-900 rounded px-2 py-1 text-xs font-semibold"
	}, thing.name)))))))))));
};

export { TimePlace as default };