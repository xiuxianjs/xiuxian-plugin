import _lvy_asset_11_default from "../../_virtual/_lvy-asset_11.js";
import _lvy_asset_12_default from "../../_virtual/_lvy-asset_12.js";
import HTML from "./HTML.js";
import { Image } from "jsxp";
import React from "react";
import classNames from "classnames";

// src/resources/html/shituhelp.tsx
const ShituHelp = ({ version, helpData = [] }) => {
	return /* @__PURE__ */ React.createElement(HTML, null, /* @__PURE__ */ React.createElement("div", {
		className: " bg-cover bg-center flex flex-col items-center py-8",
		style: { backgroundImage: `url('${_lvy_asset_11_default}')` }
	}, /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-2xl mx-auto" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-xl shadow-lg bg-white/80 p-6 mb-6 flex flex-col items-center" }, /* @__PURE__ */ React.createElement("div", { className: "text-2xl font-bold text-blue-700 mb-2 flex items-center gap-2" }, /* @__PURE__ */ React.createElement("span", { className: "flex w-10 h-10 rounded bg-blue-200 items-center justify-center" }, /* @__PURE__ */ React.createElement(Image, {
		src: _lvy_asset_12_default,
		alt: "icon",
		className: "w-8 h-8"
	})), "#师徒帮助", /* @__PURE__ */ React.createElement("span", { className: "ml-2 text-base text-gray-500" }, version))), helpData.map((val, idx) => /* @__PURE__ */ React.createElement("div", {
		className: "rounded-xl shadow bg-white/70 p-4 mb-6",
		key: idx
	}, /* @__PURE__ */ React.createElement("div", { className: "text-lg font-semibold text-blue-600 mb-2" }, val.group), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4" }, val.list.map((item, i) => /* @__PURE__ */ React.createElement("div", {
		className: "flex items-start gap-3 p-3 border rounded-lg bg-gray-50",
		key: i
	}, /* @__PURE__ */ React.createElement("span", { className: classNames("flex w-10 h-10 rounded bg-blue-100 items-center justify-center", item.icon) }, /* @__PURE__ */ React.createElement(Image, {
		src: _lvy_asset_12_default,
		alt: "icon",
		className: "w-8 h-8"
	})), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", { className: "block text-base text-blue-800 mb-1" }, item.title), /* @__PURE__ */ React.createElement("span", { className: "block text-sm text-gray-700" }, item.desc))))))), /* @__PURE__ */ React.createElement("div", { className: "text-center text-gray-500 mt-8" }, "Created By xiuxian", /* @__PURE__ */ React.createElement("span", { className: "ml-2 text-base text-blue-400" }, "@1.3.0")))));
};

export { ShituHelp as default };