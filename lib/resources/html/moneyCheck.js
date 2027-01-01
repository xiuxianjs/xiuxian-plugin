import HTML from "./HTML.js";
import _lvy_asset_2_default from "../../_virtual/_lvy-asset_2.js";
import { BackgroundImage } from "jsxp";
import React from "react";

// src/resources/html/moneyCheck.tsx
const MoneyCheck = ({ userId, victory, victory_num, defeated, defeated_num }) => {
	return /* @__PURE__ */ React.createElement(HTML, null, /* @__PURE__ */ React.createElement(BackgroundImage, {
		className: " w-full flex items-center justify-center p-6 md:p-12 relative bg-center bg-cover",
		src: _lvy_asset_2_default
	}, /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 bg-gradient-to-b from-white/90 via-white/70 to-blue-200/80 pointer-events-none" }), /* @__PURE__ */ React.createElement("main", { className: "relative max-w-md w-full bg-gradient-to-tr from-blue-100/60 to-blue-200/50 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 p-8 flex flex-col items-center gap-8\n        hover:scale-[1.02] transition-transform duration-300" }, /* @__PURE__ */ React.createElement("h1", {
		className: "text-4xl md:text-5xl font-extrabold tracking-widest text-blue-900 drop-shadow-lg",
		style: { textShadow: "0 0 6px rgba(0,0,80,0.7)" }
	}, "金银坊记录"), /* @__PURE__ */ React.createElement("div", { className: "text-lg text-blue-800 font-semibold tracking-wide select-none" }, "账号：", userId), /* @__PURE__ */ React.createElement("div", { className: "w-full grid grid-cols-2 gap-6 text-blue-900 font-semibold text-xl" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-col items-center gap-1 p-4 rounded-xl bg-white/40 backdrop-blur-sm shadow-md border border-white/40" }, /* @__PURE__ */ React.createElement("div", { className: "uppercase tracking-wider text-sm" }, "胜场"), /* @__PURE__ */ React.createElement("div", { className: "text-3xl font-extrabold text-blue-700" }, victory), /* @__PURE__ */ React.createElement("div", { className: "text-xs text-blue-600 mt-1" }, "共卷走灵石"), /* @__PURE__ */ React.createElement("div", { className: "text-2xl font-bold text-blue-800" }, victory_num)), /* @__PURE__ */ React.createElement("div", { className: "flex flex-col items-center gap-1 p-4 rounded-xl bg-white/40 backdrop-blur-sm shadow-md border border-white/40" }, /* @__PURE__ */ React.createElement("div", { className: "uppercase tracking-wider text-sm" }, "败场"), /* @__PURE__ */ React.createElement("div", { className: "text-3xl font-extrabold text-red-600" }, defeated), /* @__PURE__ */ React.createElement("div", { className: "text-xs text-red-500 mt-1" }, "共献祭灵石"), /* @__PURE__ */ React.createElement("div", { className: "text-2xl font-bold text-red-700" }, defeated_num))))));
};

export { MoneyCheck as default };