import _lvy_asset_5_default from "../../_virtual/_lvy-asset_5.js";
import React from "react";
import classNames from "classnames";

// src/resources/html/Avatar.tsx
/**
*
* @param param0
* @returns
*/
const Avatar = ({ src, rootClassName, className, stateSrc }) => {
	return /* @__PURE__ */ React.createElement("div", { className: classNames(rootClassName, "relative flex items-center justify-center w-40 h-40") }, /* @__PURE__ */ React.createElement("div", {
		className: "absolute inset-0 w-full h-full rounded-full bg-cover bg-center z-10",
		style: { backgroundImage: `url(${stateSrc ?? _lvy_asset_5_default})` }
	}), /* @__PURE__ */ React.createElement("div", {
		className: classNames(className, "relative w-28 h-28 rounded-full bg-cover bg-center ring-4 ring-white/30 shadow-card z-20"),
		style: { backgroundImage: `url(${src})` }
	}));
};

export { Avatar };