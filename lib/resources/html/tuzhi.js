import _lvy_asset_2_default from "../../_virtual/_lvy-asset_2.js";
import HTML from "./HTML.js";
import { BackgroundImage } from "jsxp";
import React from "react";
import classNames from "classnames";

// src/resources/html/tuzhi.tsx
const Tuzhi = ({ tuzhi_list }) => {
	const getWeaponTypeIcon = (name) => {
		if (name.includes("剑")) return "⚔️";
		if (name.includes("刀")) return "🗡️";
		if (name.includes("枪")) return "🔱";
		if (name.includes("弓")) return "🏹";
		if (name.includes("盾")) return "🛡️";
		if (name.includes("甲")) return "🥋";
		if (name.includes("袍")) return "👘";
		if (name.includes("靴")) return "👢";
		if (name.includes("冠")) return "👑";
		if (name.includes("戒")) return "💍";
		if (name.includes("链")) return "📿";
		return "🔨";
	};
	const getSuccessRateColor = (rate) => {
		const percentage = rate * 100;
		if (percentage >= 80) return "text-blue-700";
		if (percentage >= 60) return "text-blue-600";
		if (percentage >= 40) return "text-blue-500";
		return "text-blue-400";
	};
	const getSuccessRateBg = (rate) => {
		const percentage = rate * 100;
		if (percentage >= 80) return "bg-gradient-to-r from-blue-100/80 to-blue-200/60";
		if (percentage >= 60) return "bg-gradient-to-r from-blue-100/70 to-blue-200/50";
		if (percentage >= 40) return "bg-gradient-to-r from-blue-100/60 to-blue-200/40";
		return "bg-gradient-to-r from-blue-100/50 to-blue-200/30";
	};
	return /* @__PURE__ */ React.createElement(HTML, null, /* @__PURE__ */ React.createElement(BackgroundImage, {
		src: _lvy_asset_2_default,
		className: " bg-cover bg-center flex flex-col items-center justify-center p-4 font-serif relative overflow-hidden"
	}, /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 bg-gradient-to-b from-blue-900/20 via-transparent to-blue-800/30 pointer-events-none" }), /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 pointer-events-none" }, /* @__PURE__ */ React.createElement("div", { className: "absolute top-20 left-10 w-2 h-2 bg-blue-400/40 rounded-full" }), /* @__PURE__ */ React.createElement("div", { className: "absolute top-40 right-20 w-1 h-1 bg-blue-300/50 rounded-full" }), /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-40 left-20 w-1.5 h-1.5 bg-blue-400/30 rounded-full" }), /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-20 right-10 w-1 h-1 bg-blue-300/40 rounded-full" }), /* @__PURE__ */ React.createElement("div", { className: "absolute top-1/3 left-1/4 w-1 h-1 bg-blue-400/30 rounded-full" }), /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-1/3 right-1/4 w-1.5 h-1.5 bg-blue-300/40 rounded-full" })), /* @__PURE__ */ React.createElement("div", { className: "h-8 w-full" }), /* @__PURE__ */ React.createElement("div", { className: "relative z-10 w-full max-w-xl flex flex-col items-center px-5 mb-8" }, /* @__PURE__ */ React.createElement("div", { className: "relative w-full" }, /* @__PURE__ */ React.createElement("div", { className: "absolute -top-2 left-1/2 transform -translate-x-1/2 w-20 h-2 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full shadow-lg" }), /* @__PURE__ */ React.createElement("div", { className: "absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-16 h-1 bg-gradient-to-r from-blue-300 to-blue-500 rounded-full shadow-md" }), /* @__PURE__ */ React.createElement("div", { className: "border-2 border-gradient-to-r  rounded-2xl w-full flex flex-col justify-center bg-gradient-to-br from-white/80 via-white/60 to-white/40 backdrop-blur-xl shadow-2xl py-8 relative overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 bg-gradient-to-r from-blue-400/5 via-transparent to-blue-600/5" }), /* @__PURE__ */ React.createElement("div", { className: "absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-400/20 to-transparent" }), /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-600/20 to-transparent" }), /* @__PURE__ */ React.createElement("div", { className: "absolute top-2 left-4 w-1 h-1 bg-blue-400/60 rounded-full" }), /* @__PURE__ */ React.createElement("div", { className: "absolute top-2 right-4 w-1 h-1 bg-blue-600/60 rounded-full" }), /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-2 left-4 w-1 h-1 bg-blue-300/60 rounded-full" }), /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-2 right-4 w-1 h-1 bg-blue-500/60 rounded-full" }), /* @__PURE__ */ React.createElement("div", { className: "flex flex-col items-center gap-4 relative z-10" }, /* @__PURE__ */ React.createElement("span", {
		className: "text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-blue-600 to-blue-700 tracking-widest",
		style: {
			textShadow: "0 4px 8px rgba(0,0,0,0.3)",
			filter: "drop-shadow(0 2px 4px rgba(59, 130, 246, 0.3))"
		}
	}, "🔨 炼器图纸 🔨"), /* @__PURE__ */ React.createElement("div", { className: "flex flex-col md:flex-row gap-4 text-center" }, /* @__PURE__ */ React.createElement("div", { className: "px-4 py-2 bg-gradient-to-r from-blue-100/80 to-blue-200/60 rounded-lg border border-blue-300/50 backdrop-blur-sm" }, /* @__PURE__ */ React.createElement("div", { className: "text-blue-700 font-medium" }, "炼制指令"), /* @__PURE__ */ React.createElement("div", { className: "text-blue-600 text-sm" }, "#打造+武器名")), /* @__PURE__ */ React.createElement("div", { className: "px-4 py-2 bg-gradient-to-r from-blue-100/70 to-blue-200/50 rounded-lg border border-blue-300/50 backdrop-blur-sm" }, /* @__PURE__ */ React.createElement("div", { className: "text-blue-700 font-medium" }, "成功率计算"), /* @__PURE__ */ React.createElement("div", { className: "text-blue-600 text-sm" }, "基础成功率 + 职业等级加成"))))))), /* @__PURE__ */ React.createElement("div", { className: "relative z-10 w-full max-w-5xl min-w-xl flex flex-col items-center px-5 gap-6" }, tuzhi_list?.map((item, index) => /* @__PURE__ */ React.createElement("div", {
		key: index,
		className: "relative min-w-[34rem] backdrop-blur-xl shadow-xl border-2 p-6 rounded-2xl border-blue-400/40 bg-gradient-to-r from-white/80 to-white/60 shadow-blue-500/20"
	}, /* @__PURE__ */ React.createElement("div", { className: "absolute top-0 left-0 w-6 h-1 bg-gradient-to-r from-blue-400/40 to-transparent" }), /* @__PURE__ */ React.createElement("div", { className: "absolute top-0 right-0 w-6 h-1 bg-gradient-to-l from-blue-600/40 to-transparent" }), /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-0 left-0 w-6 h-1 bg-gradient-to-r from-blue-300/40 to-transparent" }), /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-0 right-0 w-6 h-1 bg-gradient-to-l from-blue-500/40 to-transparent" }), /* @__PURE__ */ React.createElement("div", { className: "absolute top-2 right-2 w-2 h-2 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full opacity-60" }), /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-2 left-2 w-1.5 h-1.5 bg-gradient-to-br from-blue-300 to-blue-500 rounded-full opacity-40" }), /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between w-full mb-6 relative" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "text-3xl" }, getWeaponTypeIcon(item.name)), /* @__PURE__ */ React.createElement("div", { className: "flex flex-col" }, /* @__PURE__ */ React.createElement("span", { className: "font-bold text-2xl text-blue-700 tracking-wide" }, item.name), /* @__PURE__ */ React.createElement("div", { className: "text-sm text-blue-600/70 mt-1" }, "炼器图纸 · 神兵利器"))), /* @__PURE__ */ React.createElement("div", { className: "flex flex-col items-end" }, /* @__PURE__ */ React.createElement("div", { className: classNames("px-3 py-1 rounded-lg border border-blue-300/50 backdrop-blur-sm", getSuccessRateBg(item.rate)) }, /* @__PURE__ */ React.createElement("span", { className: classNames("text-lg font-bold", getSuccessRateColor(item.rate)) }, ~~(item.rate * 100), "%")), /* @__PURE__ */ React.createElement("div", { className: "text-xs text-blue-600/70 mt-1" }, "基础成功率"))), item.materials && item.materials.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "w-full" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 mb-4" }, /* @__PURE__ */ React.createElement("span", { className: "text-lg" }, "📦"), /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-blue-700" }, "炼制材料")), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-3" }, item.materials.map((material, idx) => /* @__PURE__ */ React.createElement("div", {
		key: idx,
		className: "relative"
	}, /* @__PURE__ */ React.createElement("span", { className: "inline-block bg-gradient-to-r from-blue-100/80 to-blue-200/60 text-blue-700 rounded-lg px-4 py-2 text-sm font-medium border border-blue-300/50 backdrop-blur-sm" }, material.name, " × ", material.amount))))), /* @__PURE__ */ React.createElement("div", { className: "mt-6 p-4 bg-gradient-to-r from-blue-100/60 to-blue-200/40 rounded-xl border border-blue-300/30 backdrop-blur-sm" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 text-blue-700/80 text-sm" }, /* @__PURE__ */ React.createElement("span", null, "💡"), /* @__PURE__ */ React.createElement("span", null, "提示：职业等级越高，炼制成功率加成越大")))))), /* @__PURE__ */ React.createElement("div", { className: "h-8 w-full" })));
};

export { Tuzhi as default };