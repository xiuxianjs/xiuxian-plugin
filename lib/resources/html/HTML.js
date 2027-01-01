import _lvy_styles_a0f303b3d6c1db0b5a936daf_default from "../../_virtual/_lvy-styles_a0f303b3d6c1db0b5a936daf.js";
import _lvy_asset_2_default from "../../_virtual/_lvy-asset_2.js";
import { LinkStyleSheet } from "jsxp";
import React from "react";
import classNames from "classnames";

// src/resources/html/HTML.tsx
const HTML = (props) => {
	const { linkStyleSheets = [], dangerouslySetInnerHTML, children, className, ...reSet } = props;
	return /* @__PURE__ */ React.createElement("html", { className: "p-0 m-0" }, /* @__PURE__ */ React.createElement("head", null, /* @__PURE__ */ React.createElement(LinkStyleSheet, { src: _lvy_styles_a0f303b3d6c1db0b5a936daf_default }), linkStyleSheets.map((src, index) => /* @__PURE__ */ React.createElement(LinkStyleSheet, {
		key: index,
		src
	})), /* @__PURE__ */ React.createElement("meta", {
		httpEquiv: "content-type",
		content: "text/html;charset=utf-8"
	}), /* @__PURE__ */ React.createElement("style", { dangerouslySetInnerHTML: { __html: `
              @font-face {
                font-family: 'tttgbnumber';
                src: url('${_lvy_asset_2_default}'); 
                font-weight: normal; 
                font-style: normal; 
              }
              body { 
                font-family: 'tttgbnumber', 
                system-ui, sans-serif; 
              }
            ` } }), dangerouslySetInnerHTML && /* @__PURE__ */ React.createElement("style", { dangerouslySetInnerHTML })), /* @__PURE__ */ React.createElement("body", {
		className: classNames("p-0 m-0 w-full text-center", className),
		...reSet
	}, children));
};

export { HTML as default };