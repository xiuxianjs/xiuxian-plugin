import HTML from "./HTML.js";
import _lvy_asset_1_default from "../../_virtual/_lvy-asset_1.js";
import { BackgroundImage } from "jsxp";
import React from "react";

// src/resources/html/gongfa.tsx
const Gongfa = ({ gongfa_need = [], gongfa_have = [] }) => {
	return /* @__PURE__ */ React.createElement(HTML, null, /* @__PURE__ */ React.createElement(BackgroundImage, {
		src: _lvy_asset_1_default,
		className: " w-full text-center p-4 md:p-8 bg-top "
	}, /* @__PURE__ */ React.createElement("main", { className: "max-w-5xl mx-auto space-y-10" }, gongfa_need.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "rounded-2xl bg-black/30 backdrop-blur-lg border border-yellow-500/30 p-6 shadow-2xl space-y-4" }, /* @__PURE__ */ React.createElement("h2", { className: "text-lg md:text-xl font-bold tracking-wide text-yellow-200 drop-shadow" }, "【未学习】"), /* @__PURE__ */ React.createElement("div", { className: "grid gap-6 sm:grid-cols-2" }, gongfa_need.map((item, index) => /* @__PURE__ */ React.createElement("article", {
		key: index,
		className: "rounded-xl bg-gradient-to-b from-green-800/40 to-green-900/40 p-4 border border-yellow-500/30 shadow-inner transition transform hover:-translate-y-1 hover:shadow-yellow-500/40"
	}, /* @__PURE__ */ React.createElement("h3", { className: "text-lg font-bold text-yellow-300 drop-shadow mb-2" }, item.name), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-green-100/90" }, "修炼加成：", /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-yellow-200" }, (item.修炼加成 * 100).toFixed(0), "%")), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-green-100/90" }, "价格：", /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-yellow-200" }, item.出售价.toFixed(0))))))), gongfa_have.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "rounded-2xl bg-black/30 backdrop-blur-lg border border-green-400/30 p-6 shadow-2xl space-y-4" }, /* @__PURE__ */ React.createElement("h2", { className: "text-lg md:text-xl font-bold tracking-wide text-green-200 drop-shadow" }, "【已学习】"), /* @__PURE__ */ React.createElement("div", { className: "grid gap-6 sm:grid-cols-2" }, gongfa_have.map((item, index) => /* @__PURE__ */ React.createElement("article", {
		key: index,
		className: "rounded-xl bg-gradient-to-b from-green-700/40 to-green-900/50 p-4 border border-green-400/30 shadow-inner transition transform hover:-translate-y-1 hover:shadow-green-400/40"
	}, /* @__PURE__ */ React.createElement("h3", { className: "text-lg font-bold text-green-200 drop-shadow mb-2" }, item.name), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-green-100/90" }, "修炼加成：", /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-green-300" }, (item.修炼加成 * 100).toFixed(0), "%")), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-green-100/90" }, "价格：", /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-green-300" }, item.出售价.toFixed(0))))))))));
};

export { Gongfa as default };