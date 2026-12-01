var e=Object.create,t=Object.defineProperty,n=Object.getOwnPropertyDescriptor,r=Object.getOwnPropertyNames,i=Object.getPrototypeOf,a=Object.prototype.hasOwnProperty,o=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t),e=null),t.exports),s=(e,i,o,s)=>{if(i&&typeof i==`object`||typeof i==`function`)for(var c=r(i),l=0,u=c.length,d;l<u;l++)d=c[l],!a.call(e,d)&&d!==o&&t(e,d,{get:(e=>i[e]).bind(null,d),enumerable:!(s=n(i,d))||s.enumerable});return e},c=(n,r,o)=>(o=n==null?{}:e(i(n)),s(r||!n||!n.__esModule||!a.call(n,`default`)?t(o,`default`,{value:n,enumerable:!0}):o,n));(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function l(e){if(e===null)return;let t=t=>{let n=new URL(t,location.href);return n.origin===location.origin&&e.includes(n.pathname)};for(let e of[`pushState`,`replaceState`]){let n=history[e].bind(history);history[e]=(r,i,a)=>{if(a!=null&&!t(a)){let t=new URL(a,location.href);if(t.origin===location.origin){e===`replaceState`?location.replace(t.href):location.assign(t.href);return}}return n(r,i,a)}}}l([`/`,`/marketplace`,`/api-store`,`/services/abracadabra`,`/privacy`,`/terms`,`/customer/login`,`/customer/consent`,`/oauth/consent`]);var u=o((e=>{var t=Symbol.for(`react.element`),n=Symbol.for(`react.portal`),r=Symbol.for(`react.fragment`),i=Symbol.for(`react.strict_mode`),a=Symbol.for(`react.profiler`),o=Symbol.for(`react.provider`),s=Symbol.for(`react.context`),c=Symbol.for(`react.forward_ref`),l=Symbol.for(`react.suspense`),u=Symbol.for(`react.memo`),d=Symbol.for(`react.lazy`),f=Symbol.iterator;function p(e){return typeof e!=`object`||!e?null:(e=f&&e[f]||e[`@@iterator`],typeof e==`function`?e:null)}var m={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},h=Object.assign,g={};function _(e,t,n){this.props=e,this.context=t,this.refs=g,this.updater=n||m}_.prototype.isReactComponent={},_.prototype.setState=function(e,t){if(typeof e!=`object`&&typeof e!=`function`&&e!=null)throw Error(`setState(...): takes an object of state variables to update or a function which returns an object of state variables.`);this.updater.enqueueSetState(this,e,t,`setState`)},_.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,`forceUpdate`)};function v(){}v.prototype=_.prototype;function y(e,t,n){this.props=e,this.context=t,this.refs=g,this.updater=n||m}var b=y.prototype=new v;b.constructor=y,h(b,_.prototype),b.isPureReactComponent=!0;var x=Array.isArray,S=Object.prototype.hasOwnProperty,C={current:null},w={key:!0,ref:!0,__self:!0,__source:!0};function T(e,n,r){var i,a={},o=null,s=null;if(n!=null)for(i in n.ref!==void 0&&(s=n.ref),n.key!==void 0&&(o=``+n.key),n)S.call(n,i)&&!w.hasOwnProperty(i)&&(a[i]=n[i]);var c=arguments.length-2;if(c===1)a.children=r;else if(1<c){for(var l=Array(c),u=0;u<c;u++)l[u]=arguments[u+2];a.children=l}if(e&&e.defaultProps)for(i in c=e.defaultProps,c)a[i]===void 0&&(a[i]=c[i]);return{$$typeof:t,type:e,key:o,ref:s,props:a,_owner:C.current}}function ee(e,n){return{$$typeof:t,type:e.type,key:n,ref:e.ref,props:e.props,_owner:e._owner}}function te(e){return typeof e==`object`&&!!e&&e.$$typeof===t}function ne(e){var t={"=":`=0`,":":`=2`};return`$`+e.replace(/[=:]/g,function(e){return t[e]})}var E=/\/+/g;function D(e,t){return typeof e==`object`&&e&&e.key!=null?ne(``+e.key):t.toString(36)}function re(e,r,i,a,o){var s=typeof e;(s===`undefined`||s===`boolean`)&&(e=null);var c=!1;if(e===null)c=!0;else switch(s){case`string`:case`number`:c=!0;break;case`object`:switch(e.$$typeof){case t:case n:c=!0}}if(c)return c=e,o=o(c),e=a===``?`.`+D(c,0):a,x(o)?(i=``,e!=null&&(i=e.replace(E,`$&/`)+`/`),re(o,r,i,``,function(e){return e})):o!=null&&(te(o)&&(o=ee(o,i+(!o.key||c&&c.key===o.key?``:(``+o.key).replace(E,`$&/`)+`/`)+e)),r.push(o)),1;if(c=0,a=a===``?`.`:a+`:`,x(e))for(var l=0;l<e.length;l++){s=e[l];var u=a+D(s,l);c+=re(s,r,i,u,o)}else if(u=p(e),typeof u==`function`)for(e=u.call(e),l=0;!(s=e.next()).done;)s=s.value,u=a+D(s,l++),c+=re(s,r,i,u,o);else if(s===`object`)throw r=String(e),Error(`Objects are not valid as a React child (found: `+(r===`[object Object]`?`object with keys {`+Object.keys(e).join(`, `)+`}`:r)+`). If you meant to render a collection of children, use an array instead.`);return c}function O(e,t,n){if(e==null)return e;var r=[],i=0;return re(e,r,``,``,function(e){return t.call(n,e,i++)}),r}function ie(e){if(e._status===-1){var t=e._result;t=t(),t.then(function(t){(e._status===0||e._status===-1)&&(e._status=1,e._result=t)},function(t){(e._status===0||e._status===-1)&&(e._status=2,e._result=t)}),e._status===-1&&(e._status=0,e._result=t)}if(e._status===1)return e._result.default;throw e._result}var k={current:null},A={transition:null},j={ReactCurrentDispatcher:k,ReactCurrentBatchConfig:A,ReactCurrentOwner:C};function ae(){throw Error(`act(...) is not supported in production builds of React.`)}e.Children={map:O,forEach:function(e,t,n){O(e,function(){t.apply(this,arguments)},n)},count:function(e){var t=0;return O(e,function(){t++}),t},toArray:function(e){return O(e,function(e){return e})||[]},only:function(e){if(!te(e))throw Error(`React.Children.only expected to receive a single React element child.`);return e}},e.Component=_,e.Fragment=r,e.Profiler=a,e.PureComponent=y,e.StrictMode=i,e.Suspense=l,e.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=j,e.act=ae,e.cloneElement=function(e,n,r){if(e==null)throw Error(`React.cloneElement(...): The argument must be a React element, but you passed `+e+`.`);var i=h({},e.props),a=e.key,o=e.ref,s=e._owner;if(n!=null){if(n.ref!==void 0&&(o=n.ref,s=C.current),n.key!==void 0&&(a=``+n.key),e.type&&e.type.defaultProps)var c=e.type.defaultProps;for(l in n)S.call(n,l)&&!w.hasOwnProperty(l)&&(i[l]=n[l]===void 0&&c!==void 0?c[l]:n[l])}var l=arguments.length-2;if(l===1)i.children=r;else if(1<l){c=Array(l);for(var u=0;u<l;u++)c[u]=arguments[u+2];i.children=c}return{$$typeof:t,type:e.type,key:a,ref:o,props:i,_owner:s}},e.createContext=function(e){return e={$$typeof:s,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:o,_context:e},e.Consumer=e},e.createElement=T,e.createFactory=function(e){var t=T.bind(null,e);return t.type=e,t},e.createRef=function(){return{current:null}},e.forwardRef=function(e){return{$$typeof:c,render:e}},e.isValidElement=te,e.lazy=function(e){return{$$typeof:d,_payload:{_status:-1,_result:e},_init:ie}},e.memo=function(e,t){return{$$typeof:u,type:e,compare:t===void 0?null:t}},e.startTransition=function(e){var t=A.transition;A.transition={};try{e()}finally{A.transition=t}},e.unstable_act=ae,e.useCallback=function(e,t){return k.current.useCallback(e,t)},e.useContext=function(e){return k.current.useContext(e)},e.useDebugValue=function(){},e.useDeferredValue=function(e){return k.current.useDeferredValue(e)},e.useEffect=function(e,t){return k.current.useEffect(e,t)},e.useId=function(){return k.current.useId()},e.useImperativeHandle=function(e,t,n){return k.current.useImperativeHandle(e,t,n)},e.useInsertionEffect=function(e,t){return k.current.useInsertionEffect(e,t)},e.useLayoutEffect=function(e,t){return k.current.useLayoutEffect(e,t)},e.useMemo=function(e,t){return k.current.useMemo(e,t)},e.useReducer=function(e,t,n){return k.current.useReducer(e,t,n)},e.useRef=function(e){return k.current.useRef(e)},e.useState=function(e){return k.current.useState(e)},e.useSyncExternalStore=function(e,t,n){return k.current.useSyncExternalStore(e,t,n)},e.useTransition=function(){return k.current.useTransition()},e.version=`18.3.1`})),d=o(((e,t)=>{t.exports=u()})),f=o((e=>{function t(e,t){var n=e.length;e.push(t);a:for(;0<n;){var r=n-1>>>1,a=e[r];if(0<i(a,t))e[r]=t,e[n]=a,n=r;else break a}}function n(e){return e.length===0?null:e[0]}function r(e){if(e.length===0)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;a:for(var r=0,a=e.length,o=a>>>1;r<o;){var s=2*(r+1)-1,c=e[s],l=s+1,u=e[l];if(0>i(c,n))l<a&&0>i(u,c)?(e[r]=u,e[l]=n,r=l):(e[r]=c,e[s]=n,r=s);else if(l<a&&0>i(u,n))e[r]=u,e[l]=n,r=l;else break a}}return t}function i(e,t){var n=e.sortIndex-t.sortIndex;return n===0?e.id-t.id:n}if(typeof performance==`object`&&typeof performance.now==`function`){var a=performance;e.unstable_now=function(){return a.now()}}else{var o=Date,s=o.now();e.unstable_now=function(){return o.now()-s}}var c=[],l=[],u=1,d=null,f=3,p=!1,m=!1,h=!1,g=typeof setTimeout==`function`?setTimeout:null,_=typeof clearTimeout==`function`?clearTimeout:null,v=typeof setImmediate<`u`?setImmediate:null;typeof navigator<`u`&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function y(e){for(var i=n(l);i!==null;){if(i.callback===null)r(l);else if(i.startTime<=e)r(l),i.sortIndex=i.expirationTime,t(c,i);else break;i=n(l)}}function b(e){if(h=!1,y(e),!m)if(n(c)!==null)m=!0,O(x);else{var t=n(l);t!==null&&ie(b,t.startTime-e)}}function x(t,i){m=!1,h&&(h=!1,_(w),w=-1),p=!0;var a=f;try{for(y(i),d=n(c);d!==null&&(!(d.expirationTime>i)||t&&!te());){var o=d.callback;if(typeof o==`function`){d.callback=null,f=d.priorityLevel;var s=o(d.expirationTime<=i);i=e.unstable_now(),typeof s==`function`?d.callback=s:d===n(c)&&r(c),y(i)}else r(c);d=n(c)}if(d!==null)var u=!0;else{var g=n(l);g!==null&&ie(b,g.startTime-i),u=!1}return u}finally{d=null,f=a,p=!1}}var S=!1,C=null,w=-1,T=5,ee=-1;function te(){return!(e.unstable_now()-ee<T)}function ne(){if(C!==null){var t=e.unstable_now();ee=t;var n=!0;try{n=C(!0,t)}finally{n?E():(S=!1,C=null)}}else S=!1}var E;if(typeof v==`function`)E=function(){v(ne)};else if(typeof MessageChannel<`u`){var D=new MessageChannel,re=D.port2;D.port1.onmessage=ne,E=function(){re.postMessage(null)}}else E=function(){g(ne,0)};function O(e){C=e,S||(S=!0,E())}function ie(t,n){w=g(function(){t(e.unstable_now())},n)}e.unstable_IdlePriority=5,e.unstable_ImmediatePriority=1,e.unstable_LowPriority=4,e.unstable_NormalPriority=3,e.unstable_Profiling=null,e.unstable_UserBlockingPriority=2,e.unstable_cancelCallback=function(e){e.callback=null},e.unstable_continueExecution=function(){m||p||(m=!0,O(x))},e.unstable_forceFrameRate=function(e){0>e||125<e?console.error(`forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported`):T=0<e?Math.floor(1e3/e):5},e.unstable_getCurrentPriorityLevel=function(){return f},e.unstable_getFirstCallbackNode=function(){return n(c)},e.unstable_next=function(e){switch(f){case 1:case 2:case 3:var t=3;break;default:t=f}var n=f;f=t;try{return e()}finally{f=n}},e.unstable_pauseExecution=function(){},e.unstable_requestPaint=function(){},e.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=f;f=e;try{return t()}finally{f=n}},e.unstable_scheduleCallback=function(r,i,a){var o=e.unstable_now();switch(typeof a==`object`&&a?(a=a.delay,a=typeof a==`number`&&0<a?o+a:o):a=o,r){case 1:var s=-1;break;case 2:s=250;break;case 5:s=1073741823;break;case 4:s=1e4;break;default:s=5e3}return s=a+s,r={id:u++,callback:i,priorityLevel:r,startTime:a,expirationTime:s,sortIndex:-1},a>o?(r.sortIndex=a,t(l,r),n(c)===null&&r===n(l)&&(h?(_(w),w=-1):h=!0,ie(b,a-o))):(r.sortIndex=s,t(c,r),m||p||(m=!0,O(x))),r},e.unstable_shouldYield=te,e.unstable_wrapCallback=function(e){var t=f;return function(){var n=f;f=t;try{return e.apply(this,arguments)}finally{f=n}}}})),p=o(((e,t)=>{t.exports=f()})),m=o((e=>{var t=d(),n=p();function r(e){for(var t=`https://reactjs.org/docs/error-decoder.html?invariant=`+e,n=1;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n]);return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}var i=new Set,a={};function o(e,t){s(e,t),s(e+`Capture`,t)}function s(e,t){for(a[e]=t,e=0;e<t.length;e++)i.add(t[e])}var c=!(typeof window>`u`||window.document===void 0||window.document.createElement===void 0),l=Object.prototype.hasOwnProperty,u=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,f={},m={};function h(e){return l.call(m,e)?!0:l.call(f,e)?!1:u.test(e)?m[e]=!0:(f[e]=!0,!1)}function g(e,t,n,r){if(n!==null&&n.type===0)return!1;switch(typeof t){case`function`:case`symbol`:return!0;case`boolean`:return r?!1:n===null?(e=e.toLowerCase().slice(0,5),e!==`data-`&&e!==`aria-`):!n.acceptsBooleans;default:return!1}}function _(e,t,n,r){if(t==null||g(e,t,n,r))return!0;if(r)return!1;if(n!==null)switch(n.type){case 3:return!t;case 4:return!1===t;case 5:return isNaN(t);case 6:return isNaN(t)||1>t}return!1}function v(e,t,n,r,i,a,o){this.acceptsBooleans=t===2||t===3||t===4,this.attributeName=r,this.attributeNamespace=i,this.mustUseProperty=n,this.propertyName=e,this.type=t,this.sanitizeURL=a,this.removeEmptyString=o}var y={};`children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style`.split(` `).forEach(function(e){y[e]=new v(e,0,!1,e,null,!1,!1)}),[[`acceptCharset`,`accept-charset`],[`className`,`class`],[`htmlFor`,`for`],[`httpEquiv`,`http-equiv`]].forEach(function(e){var t=e[0];y[t]=new v(t,1,!1,e[1],null,!1,!1)}),[`contentEditable`,`draggable`,`spellCheck`,`value`].forEach(function(e){y[e]=new v(e,2,!1,e.toLowerCase(),null,!1,!1)}),[`autoReverse`,`externalResourcesRequired`,`focusable`,`preserveAlpha`].forEach(function(e){y[e]=new v(e,2,!1,e,null,!1,!1)}),`allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope`.split(` `).forEach(function(e){y[e]=new v(e,3,!1,e.toLowerCase(),null,!1,!1)}),[`checked`,`multiple`,`muted`,`selected`].forEach(function(e){y[e]=new v(e,3,!0,e,null,!1,!1)}),[`capture`,`download`].forEach(function(e){y[e]=new v(e,4,!1,e,null,!1,!1)}),[`cols`,`rows`,`size`,`span`].forEach(function(e){y[e]=new v(e,6,!1,e,null,!1,!1)}),[`rowSpan`,`start`].forEach(function(e){y[e]=new v(e,5,!1,e.toLowerCase(),null,!1,!1)});var b=/[\-:]([a-z])/g;function x(e){return e[1].toUpperCase()}`accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height`.split(` `).forEach(function(e){var t=e.replace(b,x);y[t]=new v(t,1,!1,e,null,!1,!1)}),`xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type`.split(` `).forEach(function(e){var t=e.replace(b,x);y[t]=new v(t,1,!1,e,`http://www.w3.org/1999/xlink`,!1,!1)}),[`xml:base`,`xml:lang`,`xml:space`].forEach(function(e){var t=e.replace(b,x);y[t]=new v(t,1,!1,e,`http://www.w3.org/XML/1998/namespace`,!1,!1)}),[`tabIndex`,`crossOrigin`].forEach(function(e){y[e]=new v(e,1,!1,e.toLowerCase(),null,!1,!1)}),y.xlinkHref=new v(`xlinkHref`,1,!1,`xlink:href`,`http://www.w3.org/1999/xlink`,!0,!1),[`src`,`href`,`action`,`formAction`].forEach(function(e){y[e]=new v(e,1,!1,e.toLowerCase(),null,!0,!0)});function S(e,t,n,r){var i=y.hasOwnProperty(t)?y[t]:null;(i===null?r||!(2<t.length)||t[0]!==`o`&&t[0]!==`O`||t[1]!==`n`&&t[1]!==`N`:i.type!==0)&&(_(t,n,i,r)&&(n=null),r||i===null?h(t)&&(n===null?e.removeAttribute(t):e.setAttribute(t,``+n)):i.mustUseProperty?e[i.propertyName]=n===null?i.type!==3&&``:n:(t=i.attributeName,r=i.attributeNamespace,n===null?e.removeAttribute(t):(i=i.type,n=i===3||i===4&&!0===n?``:``+n,r?e.setAttributeNS(r,t,n):e.setAttribute(t,n))))}var C=t.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,w=Symbol.for(`react.element`),T=Symbol.for(`react.portal`),ee=Symbol.for(`react.fragment`),te=Symbol.for(`react.strict_mode`),ne=Symbol.for(`react.profiler`),E=Symbol.for(`react.provider`),D=Symbol.for(`react.context`),re=Symbol.for(`react.forward_ref`),O=Symbol.for(`react.suspense`),ie=Symbol.for(`react.suspense_list`),k=Symbol.for(`react.memo`),A=Symbol.for(`react.lazy`),j=Symbol.for(`react.offscreen`),ae=Symbol.iterator;function oe(e){return typeof e!=`object`||!e?null:(e=ae&&e[ae]||e[`@@iterator`],typeof e==`function`?e:null)}var M=Object.assign,se;function N(e){if(se===void 0)try{throw Error()}catch(e){var t=e.stack.trim().match(/\n( *(at )?)/);se=t&&t[1]||``}return`
`+se+e}var P=!1;function ce(e,t){if(!e||P)return``;P=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(t)if(t=function(){throw Error()},Object.defineProperty(t.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==`object`&&Reflect.construct){try{Reflect.construct(t,[])}catch(e){var r=e}Reflect.construct(e,[],t)}else{try{t.call()}catch(e){r=e}e.call(t.prototype)}else{try{throw Error()}catch(e){r=e}e()}}catch(t){if(t&&r&&typeof t.stack==`string`){for(var i=t.stack.split(`
`),a=r.stack.split(`
`),o=i.length-1,s=a.length-1;1<=o&&0<=s&&i[o]!==a[s];)s--;for(;1<=o&&0<=s;o--,s--)if(i[o]!==a[s]){if(o!==1||s!==1)do if(o--,s--,0>s||i[o]!==a[s]){var c=`
`+i[o].replace(` at new `,` at `);return e.displayName&&c.includes(`<anonymous>`)&&(c=c.replace(`<anonymous>`,e.displayName)),c}while(1<=o&&0<=s);break}}}finally{P=!1,Error.prepareStackTrace=n}return(e=e?e.displayName||e.name:``)?N(e):``}function le(e){switch(e.tag){case 5:return N(e.type);case 16:return N(`Lazy`);case 13:return N(`Suspense`);case 19:return N(`SuspenseList`);case 0:case 2:case 15:return e=ce(e.type,!1),e;case 11:return e=ce(e.type.render,!1),e;case 1:return e=ce(e.type,!0),e;default:return``}}function F(e){if(e==null)return null;if(typeof e==`function`)return e.displayName||e.name||null;if(typeof e==`string`)return e;switch(e){case ee:return`Fragment`;case T:return`Portal`;case ne:return`Profiler`;case te:return`StrictMode`;case O:return`Suspense`;case ie:return`SuspenseList`}if(typeof e==`object`)switch(e.$$typeof){case D:return(e.displayName||`Context`)+`.Consumer`;case E:return(e._context.displayName||`Context`)+`.Provider`;case re:var t=e.render;return e=e.displayName,e||=(e=t.displayName||t.name||``,e===``?`ForwardRef`:`ForwardRef(`+e+`)`),e;case k:return t=e.displayName||null,t===null?F(e.type)||`Memo`:t;case A:t=e._payload,e=e._init;try{return F(e(t))}catch{}}return null}function ue(e){var t=e.type;switch(e.tag){case 24:return`Cache`;case 9:return(t.displayName||`Context`)+`.Consumer`;case 10:return(t._context.displayName||`Context`)+`.Provider`;case 18:return`DehydratedFragment`;case 11:return e=t.render,e=e.displayName||e.name||``,t.displayName||(e===``?`ForwardRef`:`ForwardRef(`+e+`)`);case 7:return`Fragment`;case 5:return t;case 4:return`Portal`;case 3:return`Root`;case 6:return`Text`;case 16:return F(t);case 8:return t===te?`StrictMode`:`Mode`;case 22:return`Offscreen`;case 12:return`Profiler`;case 21:return`Scope`;case 13:return`Suspense`;case 19:return`SuspenseList`;case 25:return`TracingMarker`;case 1:case 0:case 17:case 2:case 14:case 15:if(typeof t==`function`)return t.displayName||t.name||null;if(typeof t==`string`)return t}return null}function de(e){switch(typeof e){case`boolean`:case`number`:case`string`:case`undefined`:return e;case`object`:return e;default:return``}}function fe(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()===`input`&&(t===`checkbox`||t===`radio`)}function pe(e){var t=fe(e)?`checked`:`value`,n=Object.getOwnPropertyDescriptor(e.constructor.prototype,t),r=``+e[t];if(!e.hasOwnProperty(t)&&n!==void 0&&typeof n.get==`function`&&typeof n.set==`function`){var i=n.get,a=n.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return i.call(this)},set:function(e){r=``+e,a.call(this,e)}}),Object.defineProperty(e,t,{enumerable:n.enumerable}),{getValue:function(){return r},setValue:function(e){r=``+e},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function me(e){e._valueTracker||=pe(e)}function he(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r=``;return e&&(r=fe(e)?e.checked?`true`:`false`:e.value),e=r,e!==n&&(t.setValue(e),!0)}function ge(e){if(e||=typeof document<`u`?document:void 0,e===void 0)return null;try{return e.activeElement||e.body}catch{return e.body}}function _e(e,t){var n=t.checked;return M({},t,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:n??e._wrapperState.initialChecked})}function ve(e,t){var n=t.defaultValue==null?``:t.defaultValue,r=t.checked==null?t.defaultChecked:t.checked;n=de(t.value==null?n:t.value),e._wrapperState={initialChecked:r,initialValue:n,controlled:t.type===`checkbox`||t.type===`radio`?t.checked!=null:t.value!=null}}function ye(e,t){t=t.checked,t!=null&&S(e,`checked`,t,!1)}function be(e,t){ye(e,t);var n=de(t.value),r=t.type;if(n!=null)r===`number`?(n===0&&e.value===``||e.value!=n)&&(e.value=``+n):e.value!==``+n&&(e.value=``+n);else if(r===`submit`||r===`reset`){e.removeAttribute(`value`);return}t.hasOwnProperty(`value`)?Se(e,t.type,n):t.hasOwnProperty(`defaultValue`)&&Se(e,t.type,de(t.defaultValue)),t.checked==null&&t.defaultChecked!=null&&(e.defaultChecked=!!t.defaultChecked)}function xe(e,t,n){if(t.hasOwnProperty(`value`)||t.hasOwnProperty(`defaultValue`)){var r=t.type;if(!(r!==`submit`&&r!==`reset`||t.value!==void 0&&t.value!==null))return;t=``+e._wrapperState.initialValue,n||t===e.value||(e.value=t),e.defaultValue=t}n=e.name,n!==``&&(e.name=``),e.defaultChecked=!!e._wrapperState.initialChecked,n!==``&&(e.name=n)}function Se(e,t,n){(t!==`number`||ge(e.ownerDocument)!==e)&&(n==null?e.defaultValue=``+e._wrapperState.initialValue:e.defaultValue!==``+n&&(e.defaultValue=``+n))}var Ce=Array.isArray;function we(e,t,n,r){if(e=e.options,t){t={};for(var i=0;i<n.length;i++)t[`$`+n[i]]=!0;for(n=0;n<e.length;n++)i=t.hasOwnProperty(`$`+e[n].value),e[n].selected!==i&&(e[n].selected=i),i&&r&&(e[n].defaultSelected=!0)}else{for(n=``+de(n),t=null,i=0;i<e.length;i++){if(e[i].value===n){e[i].selected=!0,r&&(e[i].defaultSelected=!0);return}t!==null||e[i].disabled||(t=e[i])}t!==null&&(t.selected=!0)}}function Te(e,t){if(t.dangerouslySetInnerHTML!=null)throw Error(r(91));return M({},t,{value:void 0,defaultValue:void 0,children:``+e._wrapperState.initialValue})}function Ee(e,t){var n=t.value;if(n==null){if(n=t.children,t=t.defaultValue,n!=null){if(t!=null)throw Error(r(92));if(Ce(n)){if(1<n.length)throw Error(r(93));n=n[0]}t=n}t??=``,n=t}e._wrapperState={initialValue:de(n)}}function De(e,t){var n=de(t.value),r=de(t.defaultValue);n!=null&&(n=``+n,n!==e.value&&(e.value=n),t.defaultValue==null&&e.defaultValue!==n&&(e.defaultValue=n)),r!=null&&(e.defaultValue=``+r)}function Oe(e){var t=e.textContent;t===e._wrapperState.initialValue&&t!==``&&t!==null&&(e.value=t)}function ke(e){switch(e){case`svg`:return`http://www.w3.org/2000/svg`;case`math`:return`http://www.w3.org/1998/Math/MathML`;default:return`http://www.w3.org/1999/xhtml`}}function Ae(e,t){return e==null||e===`http://www.w3.org/1999/xhtml`?ke(t):e===`http://www.w3.org/2000/svg`&&t===`foreignObject`?`http://www.w3.org/1999/xhtml`:e}var je,Me=function(e){return typeof MSApp<`u`&&MSApp.execUnsafeLocalFunction?function(t,n,r,i){MSApp.execUnsafeLocalFunction(function(){return e(t,n,r,i)})}:e}(function(e,t){if(e.namespaceURI!==`http://www.w3.org/2000/svg`||`innerHTML`in e)e.innerHTML=t;else{for(je||=document.createElement(`div`),je.innerHTML=`<svg>`+t.valueOf().toString()+`</svg>`,t=je.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;t.firstChild;)e.appendChild(t.firstChild)}});function Ne(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var Pe={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},Fe=[`Webkit`,`ms`,`Moz`,`O`];Object.keys(Pe).forEach(function(e){Fe.forEach(function(t){t=t+e.charAt(0).toUpperCase()+e.substring(1),Pe[t]=Pe[e]})});function Ie(e,t,n){return t==null||typeof t==`boolean`||t===``?``:n||typeof t!=`number`||t===0||Pe.hasOwnProperty(e)&&Pe[e]?(``+t).trim():t+`px`}function Le(e,t){for(var n in e=e.style,t)if(t.hasOwnProperty(n)){var r=n.indexOf(`--`)===0,i=Ie(n,t[n],r);n===`float`&&(n=`cssFloat`),r?e.setProperty(n,i):e[n]=i}}var Re=M({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function ze(e,t){if(t){if(Re[e]&&(t.children!=null||t.dangerouslySetInnerHTML!=null))throw Error(r(137,e));if(t.dangerouslySetInnerHTML!=null){if(t.children!=null)throw Error(r(60));if(typeof t.dangerouslySetInnerHTML!=`object`||!(`__html`in t.dangerouslySetInnerHTML))throw Error(r(61))}if(t.style!=null&&typeof t.style!=`object`)throw Error(r(62))}}function Be(e,t){if(e.indexOf(`-`)===-1)return typeof t.is==`string`;switch(e){case`annotation-xml`:case`color-profile`:case`font-face`:case`font-face-src`:case`font-face-uri`:case`font-face-format`:case`font-face-name`:case`missing-glyph`:return!1;default:return!0}}var Ve=null;function He(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var Ue=null,We=null,Ge=null;function Ke(e){if(e=Vi(e)){if(typeof Ue!=`function`)throw Error(r(280));var t=e.stateNode;t&&(t=Ui(t),Ue(e.stateNode,e.type,t))}}function qe(e){We?Ge?Ge.push(e):Ge=[e]:We=e}function Je(){if(We){var e=We,t=Ge;if(Ge=We=null,Ke(e),t)for(e=0;e<t.length;e++)Ke(t[e])}}function Ye(e,t){return e(t)}function Xe(){}var Ze=!1;function Qe(e,t,n){if(Ze)return e(t,n);Ze=!0;try{return Ye(e,t,n)}finally{Ze=!1,(We!==null||Ge!==null)&&(Xe(),Je())}}function $e(e,t){var n=e.stateNode;if(n===null)return null;var i=Ui(n);if(i===null)return null;n=i[t];a:switch(t){case`onClick`:case`onClickCapture`:case`onDoubleClick`:case`onDoubleClickCapture`:case`onMouseDown`:case`onMouseDownCapture`:case`onMouseMove`:case`onMouseMoveCapture`:case`onMouseUp`:case`onMouseUpCapture`:case`onMouseEnter`:(i=!i.disabled)||(e=e.type,i=e!==`button`&&e!==`input`&&e!==`select`&&e!==`textarea`),e=!i;break a;default:e=!1}if(e)return null;if(n&&typeof n!=`function`)throw Error(r(231,t,typeof n));return n}var et=!1;if(c)try{var tt={};Object.defineProperty(tt,"passive",{get:function(){et=!0}}),window.addEventListener(`test`,tt,tt),window.removeEventListener(`test`,tt,tt)}catch{et=!1}function nt(e,t,n,r,i,a,o,s,c){var l=Array.prototype.slice.call(arguments,3);try{t.apply(n,l)}catch(e){this.onError(e)}}var rt=!1,it=null,at=!1,ot=null,st={onError:function(e){rt=!0,it=e}};function ct(e,t,n,r,i,a,o,s,c){rt=!1,it=null,nt.apply(st,arguments)}function lt(e,t,n,i,a,o,s,c,l){if(ct.apply(this,arguments),rt){if(rt){var u=it;rt=!1,it=null}else throw Error(r(198));at||(at=!0,ot=u)}}function ut(e){var t=e,n=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do t=e,t.flags&4098&&(n=t.return),e=t.return;while(e)}return t.tag===3?n:null}function dt(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function ft(e){if(ut(e)!==e)throw Error(r(188))}function pt(e){var t=e.alternate;if(!t){if(t=ut(e),t===null)throw Error(r(188));return t===e?e:null}for(var n=e,i=t;;){var a=n.return;if(a===null)break;var o=a.alternate;if(o===null){if(i=a.return,i!==null){n=i;continue}break}if(a.child===o.child){for(o=a.child;o;){if(o===n)return ft(a),e;if(o===i)return ft(a),t;o=o.sibling}throw Error(r(188))}if(n.return!==i.return)n=a,i=o;else{for(var s=!1,c=a.child;c;){if(c===n){s=!0,n=a,i=o;break}if(c===i){s=!0,i=a,n=o;break}c=c.sibling}if(!s){for(c=o.child;c;){if(c===n){s=!0,n=o,i=a;break}if(c===i){s=!0,i=o,n=a;break}c=c.sibling}if(!s)throw Error(r(189))}}if(n.alternate!==i)throw Error(r(190))}if(n.tag!==3)throw Error(r(188));return n.stateNode.current===n?e:t}function mt(e){return e=pt(e),e===null?null:ht(e)}function ht(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var t=ht(e);if(t!==null)return t;e=e.sibling}return null}var gt=n.unstable_scheduleCallback,_t=n.unstable_cancelCallback,vt=n.unstable_shouldYield,yt=n.unstable_requestPaint,I=n.unstable_now,bt=n.unstable_getCurrentPriorityLevel,xt=n.unstable_ImmediatePriority,St=n.unstable_UserBlockingPriority,Ct=n.unstable_NormalPriority,wt=n.unstable_LowPriority,Tt=n.unstable_IdlePriority,Et=null,Dt=null;function Ot(e){if(Dt&&typeof Dt.onCommitFiberRoot==`function`)try{Dt.onCommitFiberRoot(Et,e,void 0,(e.current.flags&128)==128)}catch{}}var kt=Math.clz32?Math.clz32:Mt,At=Math.log,jt=Math.LN2;function Mt(e){return e>>>=0,e===0?32:31-(At(e)/jt|0)|0}var Nt=64,Pt=4194304;function Ft(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function It(e,t){var n=e.pendingLanes;if(n===0)return 0;var r=0,i=e.suspendedLanes,a=e.pingedLanes,o=n&268435455;if(o!==0){var s=o&~i;s===0?(a&=o,a!==0&&(r=Ft(a))):r=Ft(s)}else o=n&~i,o===0?a!==0&&(r=Ft(a)):r=Ft(o);if(r===0)return 0;if(t!==0&&t!==r&&(t&i)===0&&(i=r&-r,a=t&-t,i>=a||i===16&&a&4194240))return t;if(r&4&&(r|=n&16),t=e.entangledLanes,t!==0)for(e=e.entanglements,t&=r;0<t;)n=31-kt(t),i=1<<n,r|=e[n],t&=~i;return r}function Lt(e,t){switch(e){case 1:case 2:case 4:return t+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Rt(e,t){for(var n=e.suspendedLanes,r=e.pingedLanes,i=e.expirationTimes,a=e.pendingLanes;0<a;){var o=31-kt(a),s=1<<o,c=i[o];c===-1?((s&n)===0||(s&r)!==0)&&(i[o]=Lt(s,t)):c<=t&&(e.expiredLanes|=s),a&=~s}}function zt(e){return e=e.pendingLanes&-1073741825,e===0?e&1073741824?1073741824:0:e}function Bt(){var e=Nt;return Nt<<=1,!(Nt&4194240)&&(Nt=64),e}function Vt(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function Ht(e,t,n){e.pendingLanes|=t,t!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,t=31-kt(t),e[t]=n}function Ut(e,t){var n=e.pendingLanes&~t;e.pendingLanes=t,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=t,e.mutableReadLanes&=t,e.entangledLanes&=t,t=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<n;){var i=31-kt(n),a=1<<i;t[i]=0,r[i]=-1,e[i]=-1,n&=~a}}function Wt(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-kt(n),i=1<<r;i&t|e[r]&t&&(e[r]|=t),n&=~i}}var L=0;function Gt(e){return e&=-e,1<e?4<e?e&268435455?16:536870912:4:1}var Kt,qt,Jt,Yt,Xt,Zt=!1,Qt=[],$t=null,en=null,tn=null,nn=new Map,rn=new Map,an=[],on=`mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit`.split(` `);function sn(e,t){switch(e){case`focusin`:case`focusout`:$t=null;break;case`dragenter`:case`dragleave`:en=null;break;case`mouseover`:case`mouseout`:tn=null;break;case`pointerover`:case`pointerout`:nn.delete(t.pointerId);break;case`gotpointercapture`:case`lostpointercapture`:rn.delete(t.pointerId)}}function cn(e,t,n,r,i,a){return e===null||e.nativeEvent!==a?(e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:a,targetContainers:[i]},t!==null&&(t=Vi(t),t!==null&&qt(t)),e):(e.eventSystemFlags|=r,t=e.targetContainers,i!==null&&t.indexOf(i)===-1&&t.push(i),e)}function ln(e,t,n,r,i){switch(t){case`focusin`:return $t=cn($t,e,t,n,r,i),!0;case`dragenter`:return en=cn(en,e,t,n,r,i),!0;case`mouseover`:return tn=cn(tn,e,t,n,r,i),!0;case`pointerover`:var a=i.pointerId;return nn.set(a,cn(nn.get(a)||null,e,t,n,r,i)),!0;case`gotpointercapture`:return a=i.pointerId,rn.set(a,cn(rn.get(a)||null,e,t,n,r,i)),!0}return!1}function un(e){var t=Bi(e.target);if(t!==null){var n=ut(t);if(n!==null){if(t=n.tag,t===13){if(t=dt(n),t!==null){e.blockedOn=t,Xt(e.priority,function(){Jt(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function dn(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=Sn(e.domEventName,e.eventSystemFlags,t[0],e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);Ve=r,n.target.dispatchEvent(r),Ve=null}else return t=Vi(n),t!==null&&qt(t),e.blockedOn=n,!1;t.shift()}return!0}function fn(e,t,n){dn(e)&&n.delete(t)}function pn(){Zt=!1,$t!==null&&dn($t)&&($t=null),en!==null&&dn(en)&&(en=null),tn!==null&&dn(tn)&&(tn=null),nn.forEach(fn),rn.forEach(fn)}function mn(e,t){e.blockedOn===t&&(e.blockedOn=null,Zt||(Zt=!0,n.unstable_scheduleCallback(n.unstable_NormalPriority,pn)))}function hn(e){function t(t){return mn(t,e)}if(0<Qt.length){mn(Qt[0],e);for(var n=1;n<Qt.length;n++){var r=Qt[n];r.blockedOn===e&&(r.blockedOn=null)}}for($t!==null&&mn($t,e),en!==null&&mn(en,e),tn!==null&&mn(tn,e),nn.forEach(t),rn.forEach(t),n=0;n<an.length;n++)r=an[n],r.blockedOn===e&&(r.blockedOn=null);for(;0<an.length&&(n=an[0],n.blockedOn===null);)un(n),n.blockedOn===null&&an.shift()}var gn=C.ReactCurrentBatchConfig,_n=!0;function vn(e,t,n,r){var i=L,a=gn.transition;gn.transition=null;try{L=1,bn(e,t,n,r)}finally{L=i,gn.transition=a}}function yn(e,t,n,r){var i=L,a=gn.transition;gn.transition=null;try{L=4,bn(e,t,n,r)}finally{L=i,gn.transition=a}}function bn(e,t,n,r){if(_n){var i=Sn(e,t,n,r);if(i===null)fi(e,t,r,xn,n),sn(e,r);else if(ln(i,e,t,n,r))r.stopPropagation();else if(sn(e,r),t&4&&-1<on.indexOf(e)){for(;i!==null;){var a=Vi(i);if(a!==null&&Kt(a),a=Sn(e,t,n,r),a===null&&fi(e,t,r,xn,n),a===i)break;i=a}i!==null&&r.stopPropagation()}else fi(e,t,r,null,n)}}var xn=null;function Sn(e,t,n,r){if(xn=null,e=He(r),e=Bi(e),e!==null)if(t=ut(e),t===null)e=null;else if(n=t.tag,n===13){if(e=dt(t),e!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null);return xn=e,null}function Cn(e){switch(e){case`cancel`:case`click`:case`close`:case`contextmenu`:case`copy`:case`cut`:case`auxclick`:case`dblclick`:case`dragend`:case`dragstart`:case`drop`:case`focusin`:case`focusout`:case`input`:case`invalid`:case`keydown`:case`keypress`:case`keyup`:case`mousedown`:case`mouseup`:case`paste`:case`pause`:case`play`:case`pointercancel`:case`pointerdown`:case`pointerup`:case`ratechange`:case`reset`:case`resize`:case`seeked`:case`submit`:case`touchcancel`:case`touchend`:case`touchstart`:case`volumechange`:case`change`:case`selectionchange`:case`textInput`:case`compositionstart`:case`compositionend`:case`compositionupdate`:case`beforeblur`:case`afterblur`:case`beforeinput`:case`blur`:case`fullscreenchange`:case`focus`:case`hashchange`:case`popstate`:case`select`:case`selectstart`:return 1;case`drag`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`mousemove`:case`mouseout`:case`mouseover`:case`pointermove`:case`pointerout`:case`pointerover`:case`scroll`:case`toggle`:case`touchmove`:case`wheel`:case`mouseenter`:case`mouseleave`:case`pointerenter`:case`pointerleave`:return 4;case`message`:switch(bt()){case xt:return 1;case St:return 4;case Ct:case wt:return 16;case Tt:return 536870912;default:return 16}default:return 16}}var wn=null,R=null,Tn=null;function En(){if(Tn)return Tn;var e,t=R,n=t.length,r,i=`value`in wn?wn.value:wn.textContent,a=i.length;for(e=0;e<n&&t[e]===i[e];e++);var o=n-e;for(r=1;r<=o&&t[n-r]===i[a-r];r++);return Tn=i.slice(e,1<r?1-r:void 0)}function Dn(e){var t=e.keyCode;return`charCode`in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function On(){return!0}function kn(){return!1}function An(e){function t(t,n,r,i,a){for(var o in this._reactName=t,this._targetInst=r,this.type=n,this.nativeEvent=i,this.target=a,this.currentTarget=null,e)e.hasOwnProperty(o)&&(t=e[o],this[o]=t?t(i):i[o]);return this.isDefaultPrevented=(i.defaultPrevented==null?!1===i.returnValue:i.defaultPrevented)?On:kn,this.isPropagationStopped=kn,this}return M(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var e=this.nativeEvent;e&&(e.preventDefault?e.preventDefault():typeof e.returnValue!=`unknown`&&(e.returnValue=!1),this.isDefaultPrevented=On)},stopPropagation:function(){var e=this.nativeEvent;e&&(e.stopPropagation?e.stopPropagation():typeof e.cancelBubble!=`unknown`&&(e.cancelBubble=!0),this.isPropagationStopped=On)},persist:function(){},isPersistent:On}),t}var jn={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Mn=An(jn),Nn=M({},jn,{view:0,detail:0}),Pn=An(Nn),Fn,In,Ln,Rn=M({},Nn,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Jn,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return`movementX`in e?e.movementX:(e!==Ln&&(Ln&&e.type===`mousemove`?(Fn=e.screenX-Ln.screenX,In=e.screenY-Ln.screenY):In=Fn=0,Ln=e),Fn)},movementY:function(e){return`movementY`in e?e.movementY:In}}),z=An(Rn),zn=An(M({},Rn,{dataTransfer:0})),Bn=An(M({},Nn,{relatedTarget:0})),Vn=An(M({},jn,{animationName:0,elapsedTime:0,pseudoElement:0})),Hn=An(M({},jn,{clipboardData:function(e){return`clipboardData`in e?e.clipboardData:window.clipboardData}})),Un=An(M({},jn,{data:0})),Wn={Esc:`Escape`,Spacebar:` `,Left:`ArrowLeft`,Up:`ArrowUp`,Right:`ArrowRight`,Down:`ArrowDown`,Del:`Delete`,Win:`OS`,Menu:`ContextMenu`,Apps:`ContextMenu`,Scroll:`ScrollLock`,MozPrintableKey:`Unidentified`},Gn={8:`Backspace`,9:`Tab`,12:`Clear`,13:`Enter`,16:`Shift`,17:`Control`,18:`Alt`,19:`Pause`,20:`CapsLock`,27:`Escape`,32:` `,33:`PageUp`,34:`PageDown`,35:`End`,36:`Home`,37:`ArrowLeft`,38:`ArrowUp`,39:`ArrowRight`,40:`ArrowDown`,45:`Insert`,46:`Delete`,112:`F1`,113:`F2`,114:`F3`,115:`F4`,116:`F5`,117:`F6`,118:`F7`,119:`F8`,120:`F9`,121:`F10`,122:`F11`,123:`F12`,144:`NumLock`,145:`ScrollLock`,224:`Meta`},Kn={Alt:`altKey`,Control:`ctrlKey`,Meta:`metaKey`,Shift:`shiftKey`};function qn(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=Kn[e])?!!t[e]:!1}function Jn(){return qn}var Yn=An(M({},Nn,{key:function(e){if(e.key){var t=Wn[e.key]||e.key;if(t!==`Unidentified`)return t}return e.type===`keypress`?(e=Dn(e),e===13?`Enter`:String.fromCharCode(e)):e.type===`keydown`||e.type===`keyup`?Gn[e.keyCode]||`Unidentified`:``},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Jn,charCode:function(e){return e.type===`keypress`?Dn(e):0},keyCode:function(e){return e.type===`keydown`||e.type===`keyup`?e.keyCode:0},which:function(e){return e.type===`keypress`?Dn(e):e.type===`keydown`||e.type===`keyup`?e.keyCode:0}})),Xn=An(M({},Rn,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0})),Zn=An(M({},Nn,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Jn})),Qn=An(M({},jn,{propertyName:0,elapsedTime:0,pseudoElement:0})),$n=An(M({},Rn,{deltaX:function(e){return`deltaX`in e?e.deltaX:`wheelDeltaX`in e?-e.wheelDeltaX:0},deltaY:function(e){return`deltaY`in e?e.deltaY:`wheelDeltaY`in e?-e.wheelDeltaY:`wheelDelta`in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0})),er=[9,13,27,32],tr=c&&`CompositionEvent`in window,nr=null;c&&`documentMode`in document&&(nr=document.documentMode);var rr=c&&`TextEvent`in window&&!nr,ir=c&&(!tr||nr&&8<nr&&11>=nr),ar=` `,or=!1;function sr(e,t){switch(e){case`keyup`:return er.indexOf(t.keyCode)!==-1;case`keydown`:return t.keyCode!==229;case`keypress`:case`mousedown`:case`focusout`:return!0;default:return!1}}function cr(e){return e=e.detail,typeof e==`object`&&`data`in e?e.data:null}var lr=!1;function ur(e,t){switch(e){case`compositionend`:return cr(t);case`keypress`:return t.which===32?(or=!0,ar):null;case`textInput`:return e=t.data,e===ar&&or?null:e;default:return null}}function dr(e,t){if(lr)return e===`compositionend`||!tr&&sr(e,t)?(e=En(),Tn=R=wn=null,lr=!1,e):null;switch(e){case`paste`:return null;case`keypress`:if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case`compositionend`:return ir&&t.locale!==`ko`?null:t.data;default:return null}}var fr={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function pr(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t===`input`?!!fr[e.type]:t===`textarea`}function mr(e,t,n,r){qe(r),t=mi(t,`onChange`),0<t.length&&(n=new Mn(`onChange`,`change`,null,n,r),e.push({event:n,listeners:t}))}var hr=null,gr=null;function _r(e){si(e,0)}function vr(e){if(he(Hi(e)))return e}function yr(e,t){if(e===`change`)return t}var br=!1;if(c){var xr;if(c){var Sr=`oninput`in document;if(!Sr){var Cr=document.createElement(`div`);Cr.setAttribute(`oninput`,`return;`),Sr=typeof Cr.oninput==`function`}xr=Sr}else xr=!1;br=xr&&(!document.documentMode||9<document.documentMode)}function wr(){hr&&(hr.detachEvent(`onpropertychange`,Tr),gr=hr=null)}function Tr(e){if(e.propertyName===`value`&&vr(gr)){var t=[];mr(t,gr,e,He(e)),Qe(_r,t)}}function Er(e,t,n){e===`focusin`?(wr(),hr=t,gr=n,hr.attachEvent(`onpropertychange`,Tr)):e===`focusout`&&wr()}function Dr(e){if(e===`selectionchange`||e===`keyup`||e===`keydown`)return vr(gr)}function Or(e,t){if(e===`click`)return vr(t)}function kr(e,t){if(e===`input`||e===`change`)return vr(t)}function Ar(e,t){return e===t&&(e!==0||1/e==1/t)||e!==e&&t!==t}var jr=typeof Object.is==`function`?Object.is:Ar;function Mr(e,t){if(jr(e,t))return!0;if(typeof e!=`object`||!e||typeof t!=`object`||!t)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var i=n[r];if(!l.call(t,i)||!jr(e[i],t[i]))return!1}return!0}function Nr(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Pr(e,t){var n=Nr(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}a:{for(;n;){if(n.nextSibling){n=n.nextSibling;break a}n=n.parentNode}n=void 0}n=Nr(n)}}function Fr(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?Fr(e,t.parentNode):`contains`in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function Ir(){for(var e=window,t=ge();t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href==`string`}catch{n=!1}if(n)e=t.contentWindow;else break;t=ge(e.document)}return t}function Lr(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t===`input`&&(e.type===`text`||e.type===`search`||e.type===`tel`||e.type===`url`||e.type===`password`)||t===`textarea`||e.contentEditable===`true`)}function Rr(e){var t=Ir(),n=e.focusedElem,r=e.selectionRange;if(t!==n&&n&&n.ownerDocument&&Fr(n.ownerDocument.documentElement,n)){if(r!==null&&Lr(n)){if(t=r.start,e=r.end,e===void 0&&(e=t),`selectionStart`in n)n.selectionStart=t,n.selectionEnd=Math.min(e,n.value.length);else if(e=(t=n.ownerDocument||document)&&t.defaultView||window,e.getSelection){e=e.getSelection();var i=n.textContent.length,a=Math.min(r.start,i);r=r.end===void 0?a:Math.min(r.end,i),!e.extend&&a>r&&(i=r,r=a,a=i),i=Pr(n,a);var o=Pr(n,r);i&&o&&(e.rangeCount!==1||e.anchorNode!==i.node||e.anchorOffset!==i.offset||e.focusNode!==o.node||e.focusOffset!==o.offset)&&(t=t.createRange(),t.setStart(i.node,i.offset),e.removeAllRanges(),a>r?(e.addRange(t),e.extend(o.node,o.offset)):(t.setEnd(o.node,o.offset),e.addRange(t)))}}for(t=[],e=n;e=e.parentNode;)e.nodeType===1&&t.push({element:e,left:e.scrollLeft,top:e.scrollTop});for(typeof n.focus==`function`&&n.focus(),n=0;n<t.length;n++)e=t[n],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}var zr=c&&`documentMode`in document&&11>=document.documentMode,Br=null,Vr=null,B=null,Hr=!1;function Ur(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;Hr||Br==null||Br!==ge(r)||(r=Br,`selectionStart`in r&&Lr(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),B&&Mr(B,r)||(B=r,r=mi(Vr,`onSelect`),0<r.length&&(t=new Mn(`onSelect`,`select`,null,t,n),e.push({event:t,listeners:r}),t.target=Br)))}function Wr(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n[`Webkit`+e]=`webkit`+t,n[`Moz`+e]=`moz`+t,n}var Gr={animationend:Wr(`Animation`,`AnimationEnd`),animationiteration:Wr(`Animation`,`AnimationIteration`),animationstart:Wr(`Animation`,`AnimationStart`),transitionend:Wr(`Transition`,`TransitionEnd`)},Kr={},qr={};c&&(qr=document.createElement(`div`).style,`AnimationEvent`in window||(delete Gr.animationend.animation,delete Gr.animationiteration.animation,delete Gr.animationstart.animation),`TransitionEvent`in window||delete Gr.transitionend.transition);function Jr(e){if(Kr[e])return Kr[e];if(!Gr[e])return e;var t=Gr[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in qr)return Kr[e]=t[n];return e}var Yr=Jr(`animationend`),Xr=Jr(`animationiteration`),Zr=Jr(`animationstart`),Qr=Jr(`transitionend`),$r=new Map,ei=`abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel`.split(` `);function ti(e,t){$r.set(e,t),o(t,[e])}for(var ni=0;ni<ei.length;ni++){var ri=ei[ni];ti(ri.toLowerCase(),`on`+(ri[0].toUpperCase()+ri.slice(1)))}ti(Yr,`onAnimationEnd`),ti(Xr,`onAnimationIteration`),ti(Zr,`onAnimationStart`),ti(`dblclick`,`onDoubleClick`),ti(`focusin`,`onFocus`),ti(`focusout`,`onBlur`),ti(Qr,`onTransitionEnd`),s(`onMouseEnter`,[`mouseout`,`mouseover`]),s(`onMouseLeave`,[`mouseout`,`mouseover`]),s(`onPointerEnter`,[`pointerout`,`pointerover`]),s(`onPointerLeave`,[`pointerout`,`pointerover`]),o(`onChange`,`change click focusin focusout input keydown keyup selectionchange`.split(` `)),o(`onSelect`,`focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange`.split(` `)),o(`onBeforeInput`,[`compositionend`,`keypress`,`textInput`,`paste`]),o(`onCompositionEnd`,`compositionend focusout keydown keypress keyup mousedown`.split(` `)),o(`onCompositionStart`,`compositionstart focusout keydown keypress keyup mousedown`.split(` `)),o(`onCompositionUpdate`,`compositionupdate focusout keydown keypress keyup mousedown`.split(` `));var ii=`abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting`.split(` `),ai=new Set(`cancel close invalid load scroll toggle`.split(` `).concat(ii));function oi(e,t,n){var r=e.type||`unknown-event`;e.currentTarget=n,lt(r,t,void 0,e),e.currentTarget=null}function si(e,t){t=!!(t&4);for(var n=0;n<e.length;n++){var r=e[n],i=r.event;r=r.listeners;a:{var a=void 0;if(t)for(var o=r.length-1;0<=o;o--){var s=r[o],c=s.instance,l=s.currentTarget;if(s=s.listener,c!==a&&i.isPropagationStopped())break a;oi(i,s,l),a=c}else for(o=0;o<r.length;o++){if(s=r[o],c=s.instance,l=s.currentTarget,s=s.listener,c!==a&&i.isPropagationStopped())break a;oi(i,s,l),a=c}}}if(at)throw e=ot,at=!1,ot=null,e}function V(e,t){var n=t[Li];n===void 0&&(n=t[Li]=new Set);var r=e+`__bubble`;n.has(r)||(di(t,e,2,!1),n.add(r))}function ci(e,t,n){var r=0;t&&(r|=4),di(n,e,r,t)}var li=`_reactListening`+Math.random().toString(36).slice(2);function ui(e){if(!e[li]){e[li]=!0,i.forEach(function(t){t!==`selectionchange`&&(ai.has(t)||ci(t,!1,e),ci(t,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[li]||(t[li]=!0,ci(`selectionchange`,!1,t))}}function di(e,t,n,r){switch(Cn(t)){case 1:var i=vn;break;case 4:i=yn;break;default:i=bn}n=i.bind(null,t,n,e),i=void 0,!et||t!==`touchstart`&&t!==`touchmove`&&t!==`wheel`||(i=!0),r?i===void 0?e.addEventListener(t,n,!0):e.addEventListener(t,n,{capture:!0,passive:i}):i===void 0?e.addEventListener(t,n,!1):e.addEventListener(t,n,{passive:i})}function fi(e,t,n,r,i){var a=r;if(!(t&1)&&!(t&2)&&r!==null)a:for(;;){if(r===null)return;var o=r.tag;if(o===3||o===4){var s=r.stateNode.containerInfo;if(s===i||s.nodeType===8&&s.parentNode===i)break;if(o===4)for(o=r.return;o!==null;){var c=o.tag;if((c===3||c===4)&&(c=o.stateNode.containerInfo,c===i||c.nodeType===8&&c.parentNode===i))return;o=o.return}for(;s!==null;){if(o=Bi(s),o===null)return;if(c=o.tag,c===5||c===6){r=a=o;continue a}s=s.parentNode}}r=r.return}Qe(function(){var r=a,i=He(n),o=[];a:{var s=$r.get(e);if(s!==void 0){var c=Mn,l=e;switch(e){case`keypress`:if(Dn(n)===0)break a;case`keydown`:case`keyup`:c=Yn;break;case`focusin`:l=`focus`,c=Bn;break;case`focusout`:l=`blur`,c=Bn;break;case`beforeblur`:case`afterblur`:c=Bn;break;case`click`:if(n.button===2)break a;case`auxclick`:case`dblclick`:case`mousedown`:case`mousemove`:case`mouseup`:case`mouseout`:case`mouseover`:case`contextmenu`:c=z;break;case`drag`:case`dragend`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`dragstart`:case`drop`:c=zn;break;case`touchcancel`:case`touchend`:case`touchmove`:case`touchstart`:c=Zn;break;case Yr:case Xr:case Zr:c=Vn;break;case Qr:c=Qn;break;case`scroll`:c=Pn;break;case`wheel`:c=$n;break;case`copy`:case`cut`:case`paste`:c=Hn;break;case`gotpointercapture`:case`lostpointercapture`:case`pointercancel`:case`pointerdown`:case`pointermove`:case`pointerout`:case`pointerover`:case`pointerup`:c=Xn}var u=!!(t&4),d=!u&&e===`scroll`,f=u?s===null?null:s+`Capture`:s;u=[];for(var p=r,m;p!==null;){m=p;var h=m.stateNode;if(m.tag===5&&h!==null&&(m=h,f!==null&&(h=$e(p,f),h!=null&&u.push(pi(p,h,m)))),d)break;p=p.return}0<u.length&&(s=new c(s,l,null,n,i),o.push({event:s,listeners:u}))}}if(!(t&7)){a:{if(s=e===`mouseover`||e===`pointerover`,c=e===`mouseout`||e===`pointerout`,s&&n!==Ve&&(l=n.relatedTarget||n.fromElement)&&(Bi(l)||l[Ii]))break a;if((c||s)&&(s=i.window===i?i:(s=i.ownerDocument)?s.defaultView||s.parentWindow:window,c?(l=n.relatedTarget||n.toElement,c=r,l=l?Bi(l):null,l!==null&&(d=ut(l),l!==d||l.tag!==5&&l.tag!==6)&&(l=null)):(c=null,l=r),c!==l)){if(u=z,h=`onMouseLeave`,f=`onMouseEnter`,p=`mouse`,(e===`pointerout`||e===`pointerover`)&&(u=Xn,h=`onPointerLeave`,f=`onPointerEnter`,p=`pointer`),d=c==null?s:Hi(c),m=l==null?s:Hi(l),s=new u(h,p+`leave`,c,n,i),s.target=d,s.relatedTarget=m,h=null,Bi(i)===r&&(u=new u(f,p+`enter`,l,n,i),u.target=m,u.relatedTarget=d,h=u),d=h,c&&l)b:{for(u=c,f=l,p=0,m=u;m;m=hi(m))p++;for(m=0,h=f;h;h=hi(h))m++;for(;0<p-m;)u=hi(u),p--;for(;0<m-p;)f=hi(f),m--;for(;p--;){if(u===f||f!==null&&u===f.alternate)break b;u=hi(u),f=hi(f)}u=null}else u=null;c!==null&&gi(o,s,c,u,!1),l!==null&&d!==null&&gi(o,d,l,u,!0)}}a:{if(s=r?Hi(r):window,c=s.nodeName&&s.nodeName.toLowerCase(),c===`select`||c===`input`&&s.type===`file`)var g=yr;else if(pr(s))if(br)g=kr;else{g=Dr;var _=Er}else(c=s.nodeName)&&c.toLowerCase()===`input`&&(s.type===`checkbox`||s.type===`radio`)&&(g=Or);if(g&&=g(e,r)){mr(o,g,n,i);break a}_&&_(e,s,r),e===`focusout`&&(_=s._wrapperState)&&_.controlled&&s.type===`number`&&Se(s,`number`,s.value)}switch(_=r?Hi(r):window,e){case`focusin`:(pr(_)||_.contentEditable===`true`)&&(Br=_,Vr=r,B=null);break;case`focusout`:B=Vr=Br=null;break;case`mousedown`:Hr=!0;break;case`contextmenu`:case`mouseup`:case`dragend`:Hr=!1,Ur(o,n,i);break;case`selectionchange`:if(zr)break;case`keydown`:case`keyup`:Ur(o,n,i)}var v;if(tr)b:{switch(e){case`compositionstart`:var y=`onCompositionStart`;break b;case`compositionend`:y=`onCompositionEnd`;break b;case`compositionupdate`:y=`onCompositionUpdate`;break b}y=void 0}else lr?sr(e,n)&&(y=`onCompositionEnd`):e===`keydown`&&n.keyCode===229&&(y=`onCompositionStart`);y&&(ir&&n.locale!==`ko`&&(lr||y!==`onCompositionStart`?y===`onCompositionEnd`&&lr&&(v=En()):(wn=i,R=`value`in wn?wn.value:wn.textContent,lr=!0)),_=mi(r,y),0<_.length&&(y=new Un(y,e,null,n,i),o.push({event:y,listeners:_}),v?y.data=v:(v=cr(n),v!==null&&(y.data=v)))),(v=rr?ur(e,n):dr(e,n))&&(r=mi(r,`onBeforeInput`),0<r.length&&(i=new Un(`onBeforeInput`,`beforeinput`,null,n,i),o.push({event:i,listeners:r}),i.data=v))}si(o,t)})}function pi(e,t,n){return{instance:e,listener:t,currentTarget:n}}function mi(e,t){for(var n=t+`Capture`,r=[];e!==null;){var i=e,a=i.stateNode;i.tag===5&&a!==null&&(i=a,a=$e(e,n),a!=null&&r.unshift(pi(e,a,i)),a=$e(e,t),a!=null&&r.push(pi(e,a,i))),e=e.return}return r}function hi(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e||null}function gi(e,t,n,r,i){for(var a=t._reactName,o=[];n!==null&&n!==r;){var s=n,c=s.alternate,l=s.stateNode;if(c!==null&&c===r)break;s.tag===5&&l!==null&&(s=l,i?(c=$e(n,a),c!=null&&o.unshift(pi(n,c,s))):i||(c=$e(n,a),c!=null&&o.push(pi(n,c,s)))),n=n.return}o.length!==0&&e.push({event:t,listeners:o})}var _i=/\r\n?/g,vi=/\u0000|\uFFFD/g;function yi(e){return(typeof e==`string`?e:``+e).replace(_i,`
`).replace(vi,``)}function bi(e,t,n){if(t=yi(t),yi(e)!==t&&n)throw Error(r(425))}function xi(){}var Si=null,Ci=null;function wi(e,t){return e===`textarea`||e===`noscript`||typeof t.children==`string`||typeof t.children==`number`||typeof t.dangerouslySetInnerHTML==`object`&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var Ti=typeof setTimeout==`function`?setTimeout:void 0,Ei=typeof clearTimeout==`function`?clearTimeout:void 0,Di=typeof Promise==`function`?Promise:void 0,Oi=typeof queueMicrotask==`function`?queueMicrotask:Di===void 0?Ti:function(e){return Di.resolve(null).then(e).catch(ki)};function ki(e){setTimeout(function(){throw e})}function Ai(e,t){var n=t,r=0;do{var i=n.nextSibling;if(e.removeChild(n),i&&i.nodeType===8)if(n=i.data,n===`/$`){if(r===0){e.removeChild(i),hn(t);return}r--}else n!==`$`&&n!==`$?`&&n!==`$!`||r++;n=i}while(n);hn(t)}function ji(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t===`$`||t===`$!`||t===`$?`)break;if(t===`/$`)return null}}return e}function Mi(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`$`||n===`$!`||n===`$?`){if(t===0)return e;t--}else n===`/$`&&t++}e=e.previousSibling}return null}var Ni=Math.random().toString(36).slice(2),Pi=`__reactFiber$`+Ni,Fi=`__reactProps$`+Ni,Ii=`__reactContainer$`+Ni,Li=`__reactEvents$`+Ni,Ri=`__reactListeners$`+Ni,zi=`__reactHandles$`+Ni;function Bi(e){var t=e[Pi];if(t)return t;for(var n=e.parentNode;n;){if(t=n[Ii]||n[Pi]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=Mi(e);e!==null;){if(n=e[Pi])return n;e=Mi(e)}return t}e=n,n=e.parentNode}return null}function Vi(e){return e=e[Pi]||e[Ii],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function Hi(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(r(33))}function Ui(e){return e[Fi]||null}var Wi=[],Gi=-1;function Ki(e){return{current:e}}function H(e){0>Gi||(e.current=Wi[Gi],Wi[Gi]=null,Gi--)}function U(e,t){Gi++,Wi[Gi]=e.current,e.current=t}var qi={},Ji=Ki(qi),Yi=Ki(!1),Xi=qi;function Zi(e,t){var n=e.type.contextTypes;if(!n)return qi;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===t)return r.__reactInternalMemoizedMaskedChildContext;var i={},a;for(a in n)i[a]=t[a];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=t,e.__reactInternalMemoizedMaskedChildContext=i),i}function Qi(e){return e=e.childContextTypes,e!=null}function $i(){H(Yi),H(Ji)}function ea(e,t,n){if(Ji.current!==qi)throw Error(r(168));U(Ji,t),U(Yi,n)}function ta(e,t,n){var i=e.stateNode;if(t=t.childContextTypes,typeof i.getChildContext!=`function`)return n;for(var a in i=i.getChildContext(),i)if(!(a in t))throw Error(r(108,ue(e)||`Unknown`,a));return M({},n,i)}function na(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||qi,Xi=Ji.current,U(Ji,e),U(Yi,Yi.current),!0}function ra(e,t,n){var i=e.stateNode;if(!i)throw Error(r(169));n?(e=ta(e,t,Xi),i.__reactInternalMemoizedMergedChildContext=e,H(Yi),H(Ji),U(Ji,e)):H(Yi),U(Yi,n)}var ia=null,aa=!1,oa=!1;function sa(e){ia===null?ia=[e]:ia.push(e)}function ca(e){aa=!0,sa(e)}function la(){if(!oa&&ia!==null){oa=!0;var e=0,t=L;try{var n=ia;for(L=1;e<n.length;e++){var r=n[e];do r=r(!0);while(r!==null)}ia=null,aa=!1}catch(t){throw ia!==null&&(ia=ia.slice(e+1)),gt(xt,la),t}finally{L=t,oa=!1}}return null}var ua=[],da=0,fa=null,pa=0,ma=[],ha=0,ga=null,_a=1,va=``;function ya(e,t){ua[da++]=pa,ua[da++]=fa,fa=e,pa=t}function ba(e,t,n){ma[ha++]=_a,ma[ha++]=va,ma[ha++]=ga,ga=e;var r=_a;e=va;var i=32-kt(r)-1;r&=~(1<<i),n+=1;var a=32-kt(t)+i;if(30<a){var o=i-i%5;a=(r&(1<<o)-1).toString(32),r>>=o,i-=o,_a=1<<32-kt(t)+i|n<<i|r,va=a+e}else _a=1<<a|n<<i|r,va=e}function xa(e){e.return!==null&&(ya(e,1),ba(e,1,0))}function Sa(e){for(;e===fa;)fa=ua[--da],ua[da]=null,pa=ua[--da],ua[da]=null;for(;e===ga;)ga=ma[--ha],ma[ha]=null,va=ma[--ha],ma[ha]=null,_a=ma[--ha],ma[ha]=null}var Ca=null,wa=null,W=!1,Ta=null;function Ea(e,t){var n=Kl(5,null,null,0);n.elementType=`DELETED`,n.stateNode=t,n.return=e,t=e.deletions,t===null?(e.deletions=[n],e.flags|=16):t.push(n)}function Da(e,t){switch(e.tag){case 5:var n=e.type;return t=t.nodeType!==1||n.toLowerCase()!==t.nodeName.toLowerCase()?null:t,t!==null&&(e.stateNode=t,Ca=e,wa=ji(t.firstChild),!0);case 6:return t=e.pendingProps===``||t.nodeType!==3?null:t,t!==null&&(e.stateNode=t,Ca=e,wa=null,!0);case 13:return t=t.nodeType===8?t:null,t!==null&&(n=ga===null?null:{id:_a,overflow:va},e.memoizedState={dehydrated:t,treeContext:n,retryLane:1073741824},n=Kl(18,null,null,0),n.stateNode=t,n.return=e,e.child=n,Ca=e,wa=null,!0);default:return!1}}function Oa(e){return!!(e.mode&1)&&!(e.flags&128)}function ka(e){if(W){var t=wa;if(t){var n=t;if(!Da(e,t)){if(Oa(e))throw Error(r(418));t=ji(n.nextSibling);var i=Ca;t&&Da(e,t)?Ea(i,n):(e.flags=e.flags&-4097|2,W=!1,Ca=e)}}else{if(Oa(e))throw Error(r(418));e.flags=e.flags&-4097|2,W=!1,Ca=e}}}function Aa(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;Ca=e}function ja(e){if(e!==Ca)return!1;if(!W)return Aa(e),W=!0,!1;var t;if((t=e.tag!==3)&&!(t=e.tag!==5)&&(t=e.type,t=t!==`head`&&t!==`body`&&!wi(e.type,e.memoizedProps)),t&&=wa){if(Oa(e))throw Ma(),Error(r(418));for(;t;)Ea(e,t),t=ji(t.nextSibling)}if(Aa(e),e.tag===13){if(e=e.memoizedState,e=e===null?null:e.dehydrated,!e)throw Error(r(317));a:{for(e=e.nextSibling,t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`/$`){if(t===0){wa=ji(e.nextSibling);break a}t--}else n!==`$`&&n!==`$!`&&n!==`$?`||t++}e=e.nextSibling}wa=null}}else wa=Ca?ji(e.stateNode.nextSibling):null;return!0}function Ma(){for(var e=wa;e;)e=ji(e.nextSibling)}function Na(){wa=Ca=null,W=!1}function Pa(e){Ta===null?Ta=[e]:Ta.push(e)}var Fa=C.ReactCurrentBatchConfig;function Ia(e,t,n){if(e=n.ref,e!==null&&typeof e!=`function`&&typeof e!=`object`){if(n._owner){if(n=n._owner,n){if(n.tag!==1)throw Error(r(309));var i=n.stateNode}if(!i)throw Error(r(147,e));var a=i,o=``+e;return t!==null&&t.ref!==null&&typeof t.ref==`function`&&t.ref._stringRef===o?t.ref:(t=function(e){var t=a.refs;e===null?delete t[o]:t[o]=e},t._stringRef=o,t)}if(typeof e!=`string`)throw Error(r(284));if(!n._owner)throw Error(r(290,e))}return e}function La(e,t){throw e=Object.prototype.toString.call(t),Error(r(31,e===`[object Object]`?`object with keys {`+Object.keys(t).join(`, `)+`}`:e))}function G(e){var t=e._init;return t(e._payload)}function Ra(e){function t(t,n){if(e){var r=t.deletions;r===null?(t.deletions=[n],t.flags|=16):r.push(n)}}function n(n,r){if(!e)return null;for(;r!==null;)t(n,r),r=r.sibling;return null}function i(e,t){for(e=new Map;t!==null;)t.key===null?e.set(t.index,t):e.set(t.key,t),t=t.sibling;return e}function a(e,t){return e=Yl(e,t),e.index=0,e.sibling=null,e}function o(t,n,r){return t.index=r,e?(r=t.alternate,r===null?(t.flags|=2,n):(r=r.index,r<n?(t.flags|=2,n):r)):(t.flags|=1048576,n)}function s(t){return e&&t.alternate===null&&(t.flags|=2),t}function c(e,t,n,r){return t===null||t.tag!==6?(t=$l(n,e.mode,r),t.return=e,t):(t=a(t,n),t.return=e,t)}function l(e,t,n,r){var i=n.type;return i===ee?d(e,t,n.props.children,r,n.key):t!==null&&(t.elementType===i||typeof i==`object`&&i&&i.$$typeof===A&&G(i)===t.type)?(r=a(t,n.props),r.ref=Ia(e,t,n),r.return=e,r):(r=Xl(n.type,n.key,n.props,null,e.mode,r),r.ref=Ia(e,t,n),r.return=e,r)}function u(e,t,n,r){return t===null||t.tag!==4||t.stateNode.containerInfo!==n.containerInfo||t.stateNode.implementation!==n.implementation?(t=eu(n,e.mode,r),t.return=e,t):(t=a(t,n.children||[]),t.return=e,t)}function d(e,t,n,r,i){return t===null||t.tag!==7?(t=Zl(n,e.mode,r,i),t.return=e,t):(t=a(t,n),t.return=e,t)}function f(e,t,n){if(typeof t==`string`&&t!==``||typeof t==`number`)return t=$l(``+t,e.mode,n),t.return=e,t;if(typeof t==`object`&&t){switch(t.$$typeof){case w:return n=Xl(t.type,t.key,t.props,null,e.mode,n),n.ref=Ia(e,null,t),n.return=e,n;case T:return t=eu(t,e.mode,n),t.return=e,t;case A:var r=t._init;return f(e,r(t._payload),n)}if(Ce(t)||oe(t))return t=Zl(t,e.mode,n,null),t.return=e,t;La(e,t)}return null}function p(e,t,n,r){var i=t===null?null:t.key;if(typeof n==`string`&&n!==``||typeof n==`number`)return i===null?c(e,t,``+n,r):null;if(typeof n==`object`&&n){switch(n.$$typeof){case w:return n.key===i?l(e,t,n,r):null;case T:return n.key===i?u(e,t,n,r):null;case A:return i=n._init,p(e,t,i(n._payload),r)}if(Ce(n)||oe(n))return i===null?d(e,t,n,r,null):null;La(e,n)}return null}function m(e,t,n,r,i){if(typeof r==`string`&&r!==``||typeof r==`number`)return e=e.get(n)||null,c(t,e,``+r,i);if(typeof r==`object`&&r){switch(r.$$typeof){case w:return e=e.get(r.key===null?n:r.key)||null,l(t,e,r,i);case T:return e=e.get(r.key===null?n:r.key)||null,u(t,e,r,i);case A:var a=r._init;return m(e,t,n,a(r._payload),i)}if(Ce(r)||oe(r))return e=e.get(n)||null,d(t,e,r,i,null);La(t,r)}return null}function h(r,a,s,c){for(var l=null,u=null,d=a,h=a=0,g=null;d!==null&&h<s.length;h++){d.index>h?(g=d,d=null):g=d.sibling;var _=p(r,d,s[h],c);if(_===null){d===null&&(d=g);break}e&&d&&_.alternate===null&&t(r,d),a=o(_,a,h),u===null?l=_:u.sibling=_,u=_,d=g}if(h===s.length)return n(r,d),W&&ya(r,h),l;if(d===null){for(;h<s.length;h++)d=f(r,s[h],c),d!==null&&(a=o(d,a,h),u===null?l=d:u.sibling=d,u=d);return W&&ya(r,h),l}for(d=i(r,d);h<s.length;h++)g=m(d,r,h,s[h],c),g!==null&&(e&&g.alternate!==null&&d.delete(g.key===null?h:g.key),a=o(g,a,h),u===null?l=g:u.sibling=g,u=g);return e&&d.forEach(function(e){return t(r,e)}),W&&ya(r,h),l}function g(a,s,c,l){var u=oe(c);if(typeof u!=`function`)throw Error(r(150));if(c=u.call(c),c==null)throw Error(r(151));for(var d=u=null,h=s,g=s=0,_=null,v=c.next();h!==null&&!v.done;g++,v=c.next()){h.index>g?(_=h,h=null):_=h.sibling;var y=p(a,h,v.value,l);if(y===null){h===null&&(h=_);break}e&&h&&y.alternate===null&&t(a,h),s=o(y,s,g),d===null?u=y:d.sibling=y,d=y,h=_}if(v.done)return n(a,h),W&&ya(a,g),u;if(h===null){for(;!v.done;g++,v=c.next())v=f(a,v.value,l),v!==null&&(s=o(v,s,g),d===null?u=v:d.sibling=v,d=v);return W&&ya(a,g),u}for(h=i(a,h);!v.done;g++,v=c.next())v=m(h,a,g,v.value,l),v!==null&&(e&&v.alternate!==null&&h.delete(v.key===null?g:v.key),s=o(v,s,g),d===null?u=v:d.sibling=v,d=v);return e&&h.forEach(function(e){return t(a,e)}),W&&ya(a,g),u}function _(e,r,i,o){if(typeof i==`object`&&i&&i.type===ee&&i.key===null&&(i=i.props.children),typeof i==`object`&&i){switch(i.$$typeof){case w:a:{for(var c=i.key,l=r;l!==null;){if(l.key===c){if(c=i.type,c===ee){if(l.tag===7){n(e,l.sibling),r=a(l,i.props.children),r.return=e,e=r;break a}}else if(l.elementType===c||typeof c==`object`&&c&&c.$$typeof===A&&G(c)===l.type){n(e,l.sibling),r=a(l,i.props),r.ref=Ia(e,l,i),r.return=e,e=r;break a}n(e,l);break}t(e,l),l=l.sibling}i.type===ee?(r=Zl(i.props.children,e.mode,o,i.key),r.return=e,e=r):(o=Xl(i.type,i.key,i.props,null,e.mode,o),o.ref=Ia(e,r,i),o.return=e,e=o)}return s(e);case T:a:{for(l=i.key;r!==null;){if(r.key===l)if(r.tag===4&&r.stateNode.containerInfo===i.containerInfo&&r.stateNode.implementation===i.implementation){n(e,r.sibling),r=a(r,i.children||[]),r.return=e,e=r;break a}else{n(e,r);break}t(e,r),r=r.sibling}r=eu(i,e.mode,o),r.return=e,e=r}return s(e);case A:return l=i._init,_(e,r,l(i._payload),o)}if(Ce(i))return h(e,r,i,o);if(oe(i))return g(e,r,i,o);La(e,i)}return typeof i==`string`&&i!==``||typeof i==`number`?(i=``+i,r!==null&&r.tag===6?(n(e,r.sibling),r=a(r,i),r.return=e,e=r):(n(e,r),r=$l(i,e.mode,o),r.return=e,e=r),s(e)):n(e,r)}return _}var za=Ra(!0),Ba=Ra(!1),Va=Ki(null),Ha=null,Ua=null,Wa=null;function Ga(){Wa=Ua=Ha=null}function Ka(e){var t=Va.current;H(Va),e._currentValue=t}function K(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)===t?r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t):(e.childLanes|=t,r!==null&&(r.childLanes|=t)),e===n)break;e=e.return}}function qa(e,t){Ha=e,Wa=Ua=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&t)!==0&&(Ns=!0),e.firstContext=null)}function Ja(e){var t=e._currentValue;if(Wa!==e)if(e={context:e,memoizedValue:t,next:null},Ua===null){if(Ha===null)throw Error(r(308));Ua=e,Ha.dependencies={lanes:0,firstContext:e}}else Ua=Ua.next=e;return t}var Ya=null;function Xa(e){Ya===null?Ya=[e]:Ya.push(e)}function Za(e,t,n,r){var i=t.interleaved;return i===null?(n.next=n,Xa(t)):(n.next=i.next,i.next=n),t.interleaved=n,Qa(e,r)}function Qa(e,t){e.lanes|=t;var n=e.alternate;for(n!==null&&(n.lanes|=t),n=e,e=e.return;e!==null;)e.childLanes|=t,n=e.alternate,n!==null&&(n.childLanes|=t),n=e,e=e.return;return n.tag===3?n.stateNode:null}var $a=!1;function eo(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function to(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function no(e,t){return{eventTime:e,lane:t,tag:0,payload:null,callback:null,next:null}}function q(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,Q&2){var i=r.pending;return i===null?t.next=t:(t.next=i.next,i.next=t),r.pending=t,Qa(e,n)}return i=r.interleaved,i===null?(t.next=t,Xa(r)):(t.next=i.next,i.next=t),r.interleaved=t,Qa(e,n)}function ro(e,t,n){if(t=t.updateQueue,t!==null&&(t=t.shared,n&4194240)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,Wt(e,n)}}function io(e,t){var n=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var i=null,a=null;if(n=n.firstBaseUpdate,n!==null){do{var o={eventTime:n.eventTime,lane:n.lane,tag:n.tag,payload:n.payload,callback:n.callback,next:null};a===null?i=a=o:a=a.next=o,n=n.next}while(n!==null);a===null?i=a=t:a=a.next=t}else i=a=t;n={baseState:r.baseState,firstBaseUpdate:i,lastBaseUpdate:a,shared:r.shared,effects:r.effects},e.updateQueue=n;return}e=n.lastBaseUpdate,e===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}function ao(e,t,n,r){var i=e.updateQueue;$a=!1;var a=i.firstBaseUpdate,o=i.lastBaseUpdate,s=i.shared.pending;if(s!==null){i.shared.pending=null;var c=s,l=c.next;c.next=null,o===null?a=l:o.next=l,o=c;var u=e.alternate;u!==null&&(u=u.updateQueue,s=u.lastBaseUpdate,s!==o&&(s===null?u.firstBaseUpdate=l:s.next=l,u.lastBaseUpdate=c))}if(a!==null){var d=i.baseState;o=0,u=l=c=null,s=a;do{var f=s.lane,p=s.eventTime;if((r&f)===f){u!==null&&(u=u.next={eventTime:p,lane:0,tag:s.tag,payload:s.payload,callback:s.callback,next:null});a:{var m=e,h=s;switch(f=t,p=n,h.tag){case 1:if(m=h.payload,typeof m==`function`){d=m.call(p,d,f);break a}d=m;break a;case 3:m.flags=m.flags&-65537|128;case 0:if(m=h.payload,f=typeof m==`function`?m.call(p,d,f):m,f==null)break a;d=M({},d,f);break a;case 2:$a=!0}}s.callback!==null&&s.lane!==0&&(e.flags|=64,f=i.effects,f===null?i.effects=[s]:f.push(s))}else p={eventTime:p,lane:f,tag:s.tag,payload:s.payload,callback:s.callback,next:null},u===null?(l=u=p,c=d):u=u.next=p,o|=f;if(s=s.next,s===null){if(s=i.shared.pending,s===null)break;f=s,s=f.next,f.next=null,i.lastBaseUpdate=f,i.shared.pending=null}}while(1);if(u===null&&(c=d),i.baseState=c,i.firstBaseUpdate=l,i.lastBaseUpdate=u,t=i.shared.interleaved,t!==null){i=t;do o|=i.lane,i=i.next;while(i!==t)}else a===null&&(i.shared.lanes=0);Yc|=o,e.lanes=o,e.memoizedState=d}}function oo(e,t,n){if(e=t.effects,t.effects=null,e!==null)for(t=0;t<e.length;t++){var i=e[t],a=i.callback;if(a!==null){if(i.callback=null,i=n,typeof a!=`function`)throw Error(r(191,a));a.call(i)}}}var so={},co=Ki(so),lo=Ki(so),J=Ki(so);function uo(e){if(e===so)throw Error(r(174));return e}function fo(e,t){switch(U(J,t),U(lo,e),U(co,so),e=t.nodeType,e){case 9:case 11:t=(t=t.documentElement)?t.namespaceURI:Ae(null,``);break;default:e=e===8?t.parentNode:t,t=e.namespaceURI||null,e=e.tagName,t=Ae(t,e)}H(co),U(co,t)}function po(){H(co),H(lo),H(J)}function mo(e){uo(J.current);var t=uo(co.current),n=Ae(t,e.type);t!==n&&(U(lo,e),U(co,n))}function ho(e){lo.current===e&&(H(co),H(lo))}var Y=Ki(0);function go(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||n.data===`$?`||n.data===`$!`))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==void 0){if(t.flags&128)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var _o=[];function vo(){for(var e=0;e<_o.length;e++)_o[e]._workInProgressVersionPrimary=null;_o.length=0}var yo=C.ReactCurrentDispatcher,bo=C.ReactCurrentBatchConfig,xo=0,X=null,So=null,Co=null,wo=!1,To=!1,Eo=0,Do=0;function Oo(){throw Error(r(321))}function ko(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!jr(e[n],t[n]))return!1;return!0}function Ao(e,t,n,i,a,o){if(xo=o,X=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,yo.current=e===null||e.memoizedState===null?ps:ms,e=n(i,a),To){o=0;do{if(To=!1,Eo=0,25<=o)throw Error(r(301));o+=1,Co=So=null,t.updateQueue=null,yo.current=hs,e=n(i,a)}while(To)}if(yo.current=fs,t=So!==null&&So.next!==null,xo=0,Co=So=X=null,wo=!1,t)throw Error(r(300));return e}function jo(){var e=Eo!==0;return Eo=0,e}function Mo(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Co===null?X.memoizedState=Co=e:Co=Co.next=e,Co}function No(){if(So===null){var e=X.alternate;e=e===null?null:e.memoizedState}else e=So.next;var t=Co===null?X.memoizedState:Co.next;if(t!==null)Co=t,So=e;else{if(e===null)throw Error(r(310));So=e,e={memoizedState:So.memoizedState,baseState:So.baseState,baseQueue:So.baseQueue,queue:So.queue,next:null},Co===null?X.memoizedState=Co=e:Co=Co.next=e}return Co}function Po(e,t){return typeof t==`function`?t(e):t}function Fo(e){var t=No(),n=t.queue;if(n===null)throw Error(r(311));n.lastRenderedReducer=e;var i=So,a=i.baseQueue,o=n.pending;if(o!==null){if(a!==null){var s=a.next;a.next=o.next,o.next=s}i.baseQueue=a=o,n.pending=null}if(a!==null){o=a.next,i=i.baseState;var c=s=null,l=null,u=o;do{var d=u.lane;if((xo&d)===d)l!==null&&(l=l.next={lane:0,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null}),i=u.hasEagerState?u.eagerState:e(i,u.action);else{var f={lane:d,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null};l===null?(c=l=f,s=i):l=l.next=f,X.lanes|=d,Yc|=d}u=u.next}while(u!==null&&u!==o);l===null?s=i:l.next=c,jr(i,t.memoizedState)||(Ns=!0),t.memoizedState=i,t.baseState=s,t.baseQueue=l,n.lastRenderedState=i}if(e=n.interleaved,e!==null){a=e;do o=a.lane,X.lanes|=o,Yc|=o,a=a.next;while(a!==e)}else a===null&&(n.lanes=0);return[t.memoizedState,n.dispatch]}function Io(e){var t=No(),n=t.queue;if(n===null)throw Error(r(311));n.lastRenderedReducer=e;var i=n.dispatch,a=n.pending,o=t.memoizedState;if(a!==null){n.pending=null;var s=a=a.next;do o=e(o,s.action),s=s.next;while(s!==a);jr(o,t.memoizedState)||(Ns=!0),t.memoizedState=o,t.baseQueue===null&&(t.baseState=o),n.lastRenderedState=o}return[o,i]}function Lo(){}function Ro(e,t){var n=X,i=No(),a=t(),o=!jr(i.memoizedState,a);if(o&&(i.memoizedState=a,Ns=!0),i=i.queue,Xo(Vo.bind(null,n,i,e),[e]),i.getSnapshot!==t||o||Co!==null&&Co.memoizedState.tag&1){if(n.flags|=2048,Go(9,Bo.bind(null,n,i,a,t),void 0,null),Hc===null)throw Error(r(349));xo&30||zo(n,t,a)}return a}function zo(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},t=X.updateQueue,t===null?(t={lastEffect:null,stores:null},X.updateQueue=t,t.stores=[e]):(n=t.stores,n===null?t.stores=[e]:n.push(e))}function Bo(e,t,n,r){t.value=n,t.getSnapshot=r,Ho(t)&&Uo(e)}function Vo(e,t,n){return n(function(){Ho(t)&&Uo(e)})}function Ho(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!jr(e,n)}catch{return!0}}function Uo(e){var t=Qa(e,1);t!==null&&hl(t,e,1,-1)}function Wo(e){var t=Mo();return typeof e==`function`&&(e=e()),t.memoizedState=t.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Po,lastRenderedState:e},t.queue=e,e=e.dispatch=cs.bind(null,X,e),[t.memoizedState,e]}function Go(e,t,n,r){return e={tag:e,create:t,destroy:n,deps:r,next:null},t=X.updateQueue,t===null?(t={lastEffect:null,stores:null},X.updateQueue=t,t.lastEffect=e.next=e):(n=t.lastEffect,n===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e)),e}function Ko(){return No().memoizedState}function qo(e,t,n,r){var i=Mo();X.flags|=e,i.memoizedState=Go(1|t,n,void 0,r===void 0?null:r)}function Jo(e,t,n,r){var i=No();r=r===void 0?null:r;var a=void 0;if(So!==null){var o=So.memoizedState;if(a=o.destroy,r!==null&&ko(r,o.deps)){i.memoizedState=Go(t,n,a,r);return}}X.flags|=e,i.memoizedState=Go(1|t,n,a,r)}function Yo(e,t){return qo(8390656,8,e,t)}function Xo(e,t){return Jo(2048,8,e,t)}function Zo(e,t){return Jo(4,2,e,t)}function Qo(e,t){return Jo(4,4,e,t)}function $o(e,t){if(typeof t==`function`)return e=e(),t(e),function(){t(null)};if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function es(e,t,n){return n=n==null?null:n.concat([e]),Jo(4,4,$o.bind(null,t,e),n)}function ts(){}function ns(e,t){var n=No();t=t===void 0?null:t;var r=n.memoizedState;return r!==null&&t!==null&&ko(t,r[1])?r[0]:(n.memoizedState=[e,t],e)}function rs(e,t){var n=No();t=t===void 0?null:t;var r=n.memoizedState;return r!==null&&t!==null&&ko(t,r[1])?r[0]:(e=e(),n.memoizedState=[e,t],e)}function is(e,t,n){return xo&21?(jr(n,t)||(n=Bt(),X.lanes|=n,Yc|=n,e.baseState=!0),t):(e.baseState&&(e.baseState=!1,Ns=!0),e.memoizedState=n)}function as(e,t){var n=L;L=n!==0&&4>n?n:4,e(!0);var r=bo.transition;bo.transition={};try{e(!1),t()}finally{L=n,bo.transition=r}}function os(){return No().memoizedState}function ss(e,t,n){var r=ml(e);if(n={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null},ls(e))us(t,n);else if(n=Za(e,t,n,r),n!==null){var i=pl();hl(n,e,r,i),ds(n,t,r)}}function cs(e,t,n){var r=ml(e),i={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null};if(ls(e))us(t,i);else{var a=e.alternate;if(e.lanes===0&&(a===null||a.lanes===0)&&(a=t.lastRenderedReducer,a!==null))try{var o=t.lastRenderedState,s=a(o,n);if(i.hasEagerState=!0,i.eagerState=s,jr(s,o)){var c=t.interleaved;c===null?(i.next=i,Xa(t)):(i.next=c.next,c.next=i),t.interleaved=i;return}}catch{}n=Za(e,t,i,r),n!==null&&(i=pl(),hl(n,e,r,i),ds(n,t,r))}}function ls(e){var t=e.alternate;return e===X||t!==null&&t===X}function us(e,t){To=wo=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function ds(e,t,n){if(n&4194240){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,Wt(e,n)}}var fs={readContext:Ja,useCallback:Oo,useContext:Oo,useEffect:Oo,useImperativeHandle:Oo,useInsertionEffect:Oo,useLayoutEffect:Oo,useMemo:Oo,useReducer:Oo,useRef:Oo,useState:Oo,useDebugValue:Oo,useDeferredValue:Oo,useTransition:Oo,useMutableSource:Oo,useSyncExternalStore:Oo,useId:Oo,unstable_isNewReconciler:!1},ps={readContext:Ja,useCallback:function(e,t){return Mo().memoizedState=[e,t===void 0?null:t],e},useContext:Ja,useEffect:Yo,useImperativeHandle:function(e,t,n){return n=n==null?null:n.concat([e]),qo(4194308,4,$o.bind(null,t,e),n)},useLayoutEffect:function(e,t){return qo(4194308,4,e,t)},useInsertionEffect:function(e,t){return qo(4,2,e,t)},useMemo:function(e,t){var n=Mo();return t=t===void 0?null:t,e=e(),n.memoizedState=[e,t],e},useReducer:function(e,t,n){var r=Mo();return t=n===void 0?t:n(t),r.memoizedState=r.baseState=t,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:t},r.queue=e,e=e.dispatch=ss.bind(null,X,e),[r.memoizedState,e]},useRef:function(e){var t=Mo();return e={current:e},t.memoizedState=e},useState:Wo,useDebugValue:ts,useDeferredValue:function(e){return Mo().memoizedState=e},useTransition:function(){var e=Wo(!1),t=e[0];return e=as.bind(null,e[1]),Mo().memoizedState=e,[t,e]},useMutableSource:function(){},useSyncExternalStore:function(e,t,n){var i=X,a=Mo();if(W){if(n===void 0)throw Error(r(407));n=n()}else{if(n=t(),Hc===null)throw Error(r(349));xo&30||zo(i,t,n)}a.memoizedState=n;var o={value:n,getSnapshot:t};return a.queue=o,Yo(Vo.bind(null,i,o,e),[e]),i.flags|=2048,Go(9,Bo.bind(null,i,o,n,t),void 0,null),n},useId:function(){var e=Mo(),t=Hc.identifierPrefix;if(W){var n=va,r=_a;n=(r&~(1<<32-kt(r)-1)).toString(32)+n,t=`:`+t+`R`+n,n=Eo++,0<n&&(t+=`H`+n.toString(32)),t+=`:`}else n=Do++,t=`:`+t+`r`+n.toString(32)+`:`;return e.memoizedState=t},unstable_isNewReconciler:!1},ms={readContext:Ja,useCallback:ns,useContext:Ja,useEffect:Xo,useImperativeHandle:es,useInsertionEffect:Zo,useLayoutEffect:Qo,useMemo:rs,useReducer:Fo,useRef:Ko,useState:function(){return Fo(Po)},useDebugValue:ts,useDeferredValue:function(e){return is(No(),So.memoizedState,e)},useTransition:function(){return[Fo(Po)[0],No().memoizedState]},useMutableSource:Lo,useSyncExternalStore:Ro,useId:os,unstable_isNewReconciler:!1},hs={readContext:Ja,useCallback:ns,useContext:Ja,useEffect:Xo,useImperativeHandle:es,useInsertionEffect:Zo,useLayoutEffect:Qo,useMemo:rs,useReducer:Io,useRef:Ko,useState:function(){return Io(Po)},useDebugValue:ts,useDeferredValue:function(e){var t=No();return So===null?t.memoizedState=e:is(t,So.memoizedState,e)},useTransition:function(){return[Io(Po)[0],No().memoizedState]},useMutableSource:Lo,useSyncExternalStore:Ro,useId:os,unstable_isNewReconciler:!1};function gs(e,t){if(e&&e.defaultProps){for(var n in t=M({},t),e=e.defaultProps,e)t[n]===void 0&&(t[n]=e[n]);return t}return t}function _s(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n==null?t:M({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var vs={isMounted:function(e){return(e=e._reactInternals)?ut(e)===e:!1},enqueueSetState:function(e,t,n){e=e._reactInternals;var r=pl(),i=ml(e),a=no(r,i);a.payload=t,n!=null&&(a.callback=n),t=q(e,a,i),t!==null&&(hl(t,e,i,r),ro(t,e,i))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=pl(),i=ml(e),a=no(r,i);a.tag=1,a.payload=t,n!=null&&(a.callback=n),t=q(e,a,i),t!==null&&(hl(t,e,i,r),ro(t,e,i))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=pl(),r=ml(e),i=no(n,r);i.tag=2,t!=null&&(i.callback=t),t=q(e,i,r),t!==null&&(hl(t,e,r,n),ro(t,e,r))}};function ys(e,t,n,r,i,a,o){return e=e.stateNode,typeof e.shouldComponentUpdate==`function`?e.shouldComponentUpdate(r,a,o):t.prototype&&t.prototype.isPureReactComponent?!Mr(n,r)||!Mr(i,a):!0}function bs(e,t,n){var r=!1,i=qi,a=t.contextType;return typeof a==`object`&&a?a=Ja(a):(i=Qi(t)?Xi:Ji.current,r=t.contextTypes,a=(r=r!=null)?Zi(e,i):qi),t=new t(n,a),e.memoizedState=t.state!==null&&t.state!==void 0?t.state:null,t.updater=vs,e.stateNode=t,t._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=i,e.__reactInternalMemoizedMaskedChildContext=a),t}function xs(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps==`function`&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps==`function`&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&vs.enqueueReplaceState(t,t.state,null)}function Ss(e,t,n,r){var i=e.stateNode;i.props=n,i.state=e.memoizedState,i.refs={},eo(e);var a=t.contextType;typeof a==`object`&&a?i.context=Ja(a):(a=Qi(t)?Xi:Ji.current,i.context=Zi(e,a)),i.state=e.memoizedState,a=t.getDerivedStateFromProps,typeof a==`function`&&(_s(e,t,a,n),i.state=e.memoizedState),typeof t.getDerivedStateFromProps==`function`||typeof i.getSnapshotBeforeUpdate==`function`||typeof i.UNSAFE_componentWillMount!=`function`&&typeof i.componentWillMount!=`function`||(t=i.state,typeof i.componentWillMount==`function`&&i.componentWillMount(),typeof i.UNSAFE_componentWillMount==`function`&&i.UNSAFE_componentWillMount(),t!==i.state&&vs.enqueueReplaceState(i,i.state,null),ao(e,n,i,r),i.state=e.memoizedState),typeof i.componentDidMount==`function`&&(e.flags|=4194308)}function Cs(e,t){try{var n=``,r=t;do n+=le(r),r=r.return;while(r);var i=n}catch(e){i=`
Error generating stack: `+e.message+`
`+e.stack}return{value:e,source:t,stack:i,digest:null}}function ws(e,t,n){return{value:e,source:null,stack:n??null,digest:t??null}}function Ts(e,t){try{console.error(t.value)}catch(e){setTimeout(function(){throw e})}}var Es=typeof WeakMap==`function`?WeakMap:Map;function Ds(e,t,n){n=no(-1,n),n.tag=3,n.payload={element:null};var r=t.value;return n.callback=function(){rl||(rl=!0,il=r),Ts(e,t)},n}function Os(e,t,n){n=no(-1,n),n.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r==`function`){var i=t.value;n.payload=function(){return r(i)},n.callback=function(){Ts(e,t)}}var a=e.stateNode;return a!==null&&typeof a.componentDidCatch==`function`&&(n.callback=function(){Ts(e,t),typeof r!=`function`&&(al===null?al=new Set([this]):al.add(this));var n=t.stack;this.componentDidCatch(t.value,{componentStack:n===null?``:n})}),n}function ks(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new Es;var i=new Set;r.set(t,i)}else i=r.get(t),i===void 0&&(i=new Set,r.set(t,i));i.has(n)||(i.add(n),e=zl.bind(null,e,t,n),t.then(e,e))}function As(e){do{var t;if((t=e.tag===13)&&(t=e.memoizedState,t=t===null||t.dehydrated!==null),t)return e;e=e.return}while(e!==null);return null}function js(e,t,n,r,i){return e.mode&1?(e.flags|=65536,e.lanes=i,e):(e===t?e.flags|=65536:(e.flags|=128,n.flags|=131072,n.flags&=-52805,n.tag===1&&(n.alternate===null?n.tag=17:(t=no(-1,1),t.tag=2,q(n,t,1))),n.lanes|=1),e)}var Ms=C.ReactCurrentOwner,Ns=!1;function Ps(e,t,n,r){t.child=e===null?Ba(t,null,n,r):za(t,e.child,n,r)}function Fs(e,t,n,r,i){n=n.render;var a=t.ref;return qa(t,i),r=Ao(e,t,n,r,a,i),n=jo(),e!==null&&!Ns?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~i,tc(e,t,i)):(W&&n&&xa(t),t.flags|=1,Ps(e,t,r,i),t.child)}function Is(e,t,n,r,i){if(e===null){var a=n.type;return typeof a==`function`&&!ql(a)&&a.defaultProps===void 0&&n.compare===null&&n.defaultProps===void 0?(t.tag=15,t.type=a,Ls(e,t,a,r,i)):(e=Xl(n.type,null,r,t,t.mode,i),e.ref=t.ref,e.return=t,t.child=e)}if(a=e.child,(e.lanes&i)===0){var o=a.memoizedProps;if(n=n.compare,n=n===null?Mr:n,n(o,r)&&e.ref===t.ref)return tc(e,t,i)}return t.flags|=1,e=Yl(a,r),e.ref=t.ref,e.return=t,t.child=e}function Ls(e,t,n,r,i){if(e!==null){var a=e.memoizedProps;if(Mr(a,r)&&e.ref===t.ref)if(Ns=!1,t.pendingProps=r=a,(e.lanes&i)!==0)e.flags&131072&&(Ns=!0);else return t.lanes=e.lanes,tc(e,t,i)}return Bs(e,t,n,r,i)}function Rs(e,t,n){var r=t.pendingProps,i=r.children,a=e===null?null:e.memoizedState;if(r.mode===`hidden`)if(!(t.mode&1))t.memoizedState={baseLanes:0,cachePool:null,transitions:null},U(Kc,Gc),Gc|=n;else{if(!(n&1073741824))return e=a===null?n:a.baseLanes|n,t.lanes=t.childLanes=1073741824,t.memoizedState={baseLanes:e,cachePool:null,transitions:null},t.updateQueue=null,U(Kc,Gc),Gc|=e,null;t.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=a===null?n:a.baseLanes,U(Kc,Gc),Gc|=r}else a===null?r=n:(r=a.baseLanes|n,t.memoizedState=null),U(Kc,Gc),Gc|=r;return Ps(e,t,i,n),t.child}function zs(e,t){var n=t.ref;(e===null&&n!==null||e!==null&&e.ref!==n)&&(t.flags|=512,t.flags|=2097152)}function Bs(e,t,n,r,i){var a=Qi(n)?Xi:Ji.current;return a=Zi(t,a),qa(t,i),n=Ao(e,t,n,r,a,i),r=jo(),e!==null&&!Ns?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~i,tc(e,t,i)):(W&&r&&xa(t),t.flags|=1,Ps(e,t,n,i),t.child)}function Vs(e,t,n,r,i){if(Qi(n)){var a=!0;na(t)}else a=!1;if(qa(t,i),t.stateNode===null)ec(e,t),bs(t,n,r),Ss(t,n,r,i),r=!0;else if(e===null){var o=t.stateNode,s=t.memoizedProps;o.props=s;var c=o.context,l=n.contextType;typeof l==`object`&&l?l=Ja(l):(l=Qi(n)?Xi:Ji.current,l=Zi(t,l));var u=n.getDerivedStateFromProps,d=typeof u==`function`||typeof o.getSnapshotBeforeUpdate==`function`;d||typeof o.UNSAFE_componentWillReceiveProps!=`function`&&typeof o.componentWillReceiveProps!=`function`||(s!==r||c!==l)&&xs(t,o,r,l),$a=!1;var f=t.memoizedState;o.state=f,ao(t,r,o,i),c=t.memoizedState,s!==r||f!==c||Yi.current||$a?(typeof u==`function`&&(_s(t,n,u,r),c=t.memoizedState),(s=$a||ys(t,n,s,r,f,c,l))?(d||typeof o.UNSAFE_componentWillMount!=`function`&&typeof o.componentWillMount!=`function`||(typeof o.componentWillMount==`function`&&o.componentWillMount(),typeof o.UNSAFE_componentWillMount==`function`&&o.UNSAFE_componentWillMount()),typeof o.componentDidMount==`function`&&(t.flags|=4194308)):(typeof o.componentDidMount==`function`&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=c),o.props=r,o.state=c,o.context=l,r=s):(typeof o.componentDidMount==`function`&&(t.flags|=4194308),r=!1)}else{o=t.stateNode,to(e,t),s=t.memoizedProps,l=t.type===t.elementType?s:gs(t.type,s),o.props=l,d=t.pendingProps,f=o.context,c=n.contextType,typeof c==`object`&&c?c=Ja(c):(c=Qi(n)?Xi:Ji.current,c=Zi(t,c));var p=n.getDerivedStateFromProps;(u=typeof p==`function`||typeof o.getSnapshotBeforeUpdate==`function`)||typeof o.UNSAFE_componentWillReceiveProps!=`function`&&typeof o.componentWillReceiveProps!=`function`||(s!==d||f!==c)&&xs(t,o,r,c),$a=!1,f=t.memoizedState,o.state=f,ao(t,r,o,i);var m=t.memoizedState;s!==d||f!==m||Yi.current||$a?(typeof p==`function`&&(_s(t,n,p,r),m=t.memoizedState),(l=$a||ys(t,n,l,r,f,m,c)||!1)?(u||typeof o.UNSAFE_componentWillUpdate!=`function`&&typeof o.componentWillUpdate!=`function`||(typeof o.componentWillUpdate==`function`&&o.componentWillUpdate(r,m,c),typeof o.UNSAFE_componentWillUpdate==`function`&&o.UNSAFE_componentWillUpdate(r,m,c)),typeof o.componentDidUpdate==`function`&&(t.flags|=4),typeof o.getSnapshotBeforeUpdate==`function`&&(t.flags|=1024)):(typeof o.componentDidUpdate!=`function`||s===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof o.getSnapshotBeforeUpdate!=`function`||s===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=m),o.props=r,o.state=m,o.context=c,r=l):(typeof o.componentDidUpdate!=`function`||s===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof o.getSnapshotBeforeUpdate!=`function`||s===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),r=!1)}return Hs(e,t,n,r,a,i)}function Hs(e,t,n,r,i,a){zs(e,t);var o=!!(t.flags&128);if(!r&&!o)return i&&ra(t,n,!1),tc(e,t,a);r=t.stateNode,Ms.current=t;var s=o&&typeof n.getDerivedStateFromError!=`function`?null:r.render();return t.flags|=1,e!==null&&o?(t.child=za(t,e.child,null,a),t.child=za(t,null,s,a)):Ps(e,t,s,a),t.memoizedState=r.state,i&&ra(t,n,!0),t.child}function Us(e){var t=e.stateNode;t.pendingContext?ea(e,t.pendingContext,t.pendingContext!==t.context):t.context&&ea(e,t.context,!1),fo(e,t.containerInfo)}function Ws(e,t,n,r,i){return Na(),Pa(i),t.flags|=256,Ps(e,t,n,r),t.child}var Gs={dehydrated:null,treeContext:null,retryLane:0};function Ks(e){return{baseLanes:e,cachePool:null,transitions:null}}function qs(e,t,n){var r=t.pendingProps,i=Y.current,a=!1,o=!!(t.flags&128),s;if((s=o)||(s=e!==null&&e.memoizedState===null?!1:!!(i&2)),s?(a=!0,t.flags&=-129):(e===null||e.memoizedState!==null)&&(i|=1),U(Y,i&1),e===null)return ka(t),e=t.memoizedState,e!==null&&(e=e.dehydrated,e!==null)?(t.lanes=t.mode&1?e.data===`$!`?8:1073741824:1,null):(o=r.children,e=r.fallback,a?(r=t.mode,a=t.child,o={mode:`hidden`,children:o},!(r&1)&&a!==null?(a.childLanes=0,a.pendingProps=o):a=Ql(o,r,0,null),e=Zl(e,r,n,null),a.return=t,e.return=t,a.sibling=e,t.child=a,t.child.memoizedState=Ks(n),t.memoizedState=Gs,e):Js(t,o));if(i=e.memoizedState,i!==null&&(s=i.dehydrated,s!==null))return Xs(e,t,o,r,s,i,n);if(a){a=r.fallback,o=t.mode,i=e.child,s=i.sibling;var c={mode:`hidden`,children:r.children};return!(o&1)&&t.child!==i?(r=t.child,r.childLanes=0,r.pendingProps=c,t.deletions=null):(r=Yl(i,c),r.subtreeFlags=i.subtreeFlags&14680064),s===null?(a=Zl(a,o,n,null),a.flags|=2):a=Yl(s,a),a.return=t,r.return=t,r.sibling=a,t.child=r,r=a,a=t.child,o=e.child.memoizedState,o=o===null?Ks(n):{baseLanes:o.baseLanes|n,cachePool:null,transitions:o.transitions},a.memoizedState=o,a.childLanes=e.childLanes&~n,t.memoizedState=Gs,r}return a=e.child,e=a.sibling,r=Yl(a,{mode:`visible`,children:r.children}),!(t.mode&1)&&(r.lanes=n),r.return=t,r.sibling=null,e!==null&&(n=t.deletions,n===null?(t.deletions=[e],t.flags|=16):n.push(e)),t.child=r,t.memoizedState=null,r}function Js(e,t){return t=Ql({mode:`visible`,children:t},e.mode,0,null),t.return=e,e.child=t}function Ys(e,t,n,r){return r!==null&&Pa(r),za(t,e.child,null,n),e=Js(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function Xs(e,t,n,i,a,o,s){if(n)return t.flags&256?(t.flags&=-257,i=ws(Error(r(422))),Ys(e,t,s,i)):t.memoizedState===null?(o=i.fallback,a=t.mode,i=Ql({mode:`visible`,children:i.children},a,0,null),o=Zl(o,a,s,null),o.flags|=2,i.return=t,o.return=t,i.sibling=o,t.child=i,t.mode&1&&za(t,e.child,null,s),t.child.memoizedState=Ks(s),t.memoizedState=Gs,o):(t.child=e.child,t.flags|=128,null);if(!(t.mode&1))return Ys(e,t,s,null);if(a.data===`$!`){if(i=a.nextSibling&&a.nextSibling.dataset,i)var c=i.dgst;return i=c,o=Error(r(419)),i=ws(o,i,void 0),Ys(e,t,s,i)}if(c=(s&e.childLanes)!==0,Ns||c){if(i=Hc,i!==null){switch(s&-s){case 4:a=2;break;case 16:a=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:a=32;break;case 536870912:a=268435456;break;default:a=0}a=(a&(i.suspendedLanes|s))===0?a:0,a!==0&&a!==o.retryLane&&(o.retryLane=a,Qa(e,a),hl(i,e,a,-1))}return kl(),i=ws(Error(r(421))),Ys(e,t,s,i)}return a.data===`$?`?(t.flags|=128,t.child=e.child,t=Vl.bind(null,e),a._reactRetry=t,null):(e=o.treeContext,wa=ji(a.nextSibling),Ca=t,W=!0,Ta=null,e!==null&&(ma[ha++]=_a,ma[ha++]=va,ma[ha++]=ga,_a=e.id,va=e.overflow,ga=t),t=Js(t,i.children),t.flags|=4096,t)}function Zs(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),K(e.return,t,n)}function Qs(e,t,n,r,i){var a=e.memoizedState;a===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:i}:(a.isBackwards=t,a.rendering=null,a.renderingStartTime=0,a.last=r,a.tail=n,a.tailMode=i)}function $s(e,t,n){var r=t.pendingProps,i=r.revealOrder,a=r.tail;if(Ps(e,t,r.children,n),r=Y.current,r&2)r=r&1|2,t.flags|=128;else{if(e!==null&&e.flags&128)a:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&Zs(e,n,t);else if(e.tag===19)Zs(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break a;for(;e.sibling===null;){if(e.return===null||e.return===t)break a;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(U(Y,r),!(t.mode&1))t.memoizedState=null;else switch(i){case`forwards`:for(n=t.child,i=null;n!==null;)e=n.alternate,e!==null&&go(e)===null&&(i=n),n=n.sibling;n=i,n===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null),Qs(t,!1,i,n,a);break;case`backwards`:for(n=null,i=t.child,t.child=null;i!==null;){if(e=i.alternate,e!==null&&go(e)===null){t.child=i;break}e=i.sibling,i.sibling=n,n=i,i=e}Qs(t,!0,n,null,a);break;case`together`:Qs(t,!1,null,null,void 0);break;default:t.memoizedState=null}return t.child}function ec(e,t){!(t.mode&1)&&e!==null&&(e.alternate=null,t.alternate=null,t.flags|=2)}function tc(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),Yc|=t.lanes,(n&t.childLanes)===0)return null;if(e!==null&&t.child!==e.child)throw Error(r(153));if(t.child!==null){for(e=t.child,n=Yl(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=Yl(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function nc(e,t,n){switch(t.tag){case 3:Us(t),Na();break;case 5:mo(t);break;case 1:Qi(t.type)&&na(t);break;case 4:fo(t,t.stateNode.containerInfo);break;case 10:var r=t.type._context,i=t.memoizedProps.value;U(Va,r._currentValue),r._currentValue=i;break;case 13:if(r=t.memoizedState,r!==null)return r.dehydrated===null?(n&t.child.childLanes)===0?(U(Y,Y.current&1),e=tc(e,t,n),e===null?null:e.sibling):qs(e,t,n):(U(Y,Y.current&1),t.flags|=128,null);U(Y,Y.current&1);break;case 19:if(r=(n&t.childLanes)!==0,e.flags&128){if(r)return $s(e,t,n);t.flags|=128}if(i=t.memoizedState,i!==null&&(i.rendering=null,i.tail=null,i.lastEffect=null),U(Y,Y.current),r)break;return null;case 22:case 23:return t.lanes=0,Rs(e,t,n)}return tc(e,t,n)}var rc=function(e,t){for(var n=t.child;n!==null;){if(n.tag===5||n.tag===6)e.appendChild(n.stateNode);else if(n.tag!==4&&n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return;n=n.return}n.sibling.return=n.return,n=n.sibling}},ic=function(e,t,n,r){var i=e.memoizedProps;if(i!==r){e=t.stateNode,uo(co.current);var o=null;switch(n){case`input`:i=_e(e,i),r=_e(e,r),o=[];break;case`select`:i=M({},i,{value:void 0}),r=M({},r,{value:void 0}),o=[];break;case`textarea`:i=Te(e,i),r=Te(e,r),o=[];break;default:typeof i.onClick!=`function`&&typeof r.onClick==`function`&&(e.onclick=xi)}ze(n,r);var s;for(u in n=null,i)if(!r.hasOwnProperty(u)&&i.hasOwnProperty(u)&&i[u]!=null)if(u===`style`){var c=i[u];for(s in c)c.hasOwnProperty(s)&&(n||={},n[s]=``)}else u!==`dangerouslySetInnerHTML`&&u!==`children`&&u!==`suppressContentEditableWarning`&&u!==`suppressHydrationWarning`&&u!==`autoFocus`&&(a.hasOwnProperty(u)?o||=[]:(o||=[]).push(u,null));for(u in r){var l=r[u];if(c=i?.[u],r.hasOwnProperty(u)&&l!==c&&(l!=null||c!=null))if(u===`style`)if(c){for(s in c)!c.hasOwnProperty(s)||l&&l.hasOwnProperty(s)||(n||={},n[s]=``);for(s in l)l.hasOwnProperty(s)&&c[s]!==l[s]&&(n||={},n[s]=l[s])}else n||(o||=[],o.push(u,n)),n=l;else u===`dangerouslySetInnerHTML`?(l=l?l.__html:void 0,c=c?c.__html:void 0,l!=null&&c!==l&&(o||=[]).push(u,l)):u===`children`?typeof l!=`string`&&typeof l!=`number`||(o||=[]).push(u,``+l):u!==`suppressContentEditableWarning`&&u!==`suppressHydrationWarning`&&(a.hasOwnProperty(u)?(l!=null&&u===`onScroll`&&V(`scroll`,e),o||c===l||(o=[])):(o||=[]).push(u,l))}n&&(o||=[]).push(`style`,n);var u=o;(t.updateQueue=u)&&(t.flags|=4)}},ac=function(e,t,n,r){n!==r&&(t.flags|=4)};function oc(e,t){if(!W)switch(e.tailMode){case`hidden`:t=e.tail;for(var n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null;break;case`collapsed`:n=e.tail;for(var r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function sc(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags&14680064,r|=i.flags&14680064,i.return=e,i=i.sibling;else for(i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags,r|=i.flags,i.return=e,i=i.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function cc(e,t,n){var i=t.pendingProps;switch(Sa(t),t.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return sc(t),null;case 1:return Qi(t.type)&&$i(),sc(t),null;case 3:return i=t.stateNode,po(),H(Yi),H(Ji),vo(),i.pendingContext&&(i.context=i.pendingContext,i.pendingContext=null),(e===null||e.child===null)&&(ja(t)?t.flags|=4:e===null||e.memoizedState.isDehydrated&&!(t.flags&256)||(t.flags|=1024,Ta!==null&&(yl(Ta),Ta=null))),sc(t),null;case 5:ho(t);var o=uo(J.current);if(n=t.type,e!==null&&t.stateNode!=null)ic(e,t,n,i,o),e.ref!==t.ref&&(t.flags|=512,t.flags|=2097152);else{if(!i){if(t.stateNode===null)throw Error(r(166));return sc(t),null}if(e=uo(co.current),ja(t)){i=t.stateNode,n=t.type;var s=t.memoizedProps;switch(i[Pi]=t,i[Fi]=s,e=!!(t.mode&1),n){case`dialog`:V(`cancel`,i),V(`close`,i);break;case`iframe`:case`object`:case`embed`:V(`load`,i);break;case`video`:case`audio`:for(o=0;o<ii.length;o++)V(ii[o],i);break;case`source`:V(`error`,i);break;case`img`:case`image`:case`link`:V(`error`,i),V(`load`,i);break;case`details`:V(`toggle`,i);break;case`input`:ve(i,s),V(`invalid`,i);break;case`select`:i._wrapperState={wasMultiple:!!s.multiple},V(`invalid`,i);break;case`textarea`:Ee(i,s),V(`invalid`,i)}for(var c in ze(n,s),o=null,s)if(s.hasOwnProperty(c)){var l=s[c];c===`children`?typeof l==`string`?i.textContent!==l&&(!0!==s.suppressHydrationWarning&&bi(i.textContent,l,e),o=[`children`,l]):typeof l==`number`&&i.textContent!==``+l&&(!0!==s.suppressHydrationWarning&&bi(i.textContent,l,e),o=[`children`,``+l]):a.hasOwnProperty(c)&&l!=null&&c===`onScroll`&&V(`scroll`,i)}switch(n){case`input`:me(i),xe(i,s,!0);break;case`textarea`:me(i),Oe(i);break;case`select`:case`option`:break;default:typeof s.onClick==`function`&&(i.onclick=xi)}i=o,t.updateQueue=i,i!==null&&(t.flags|=4)}else{c=o.nodeType===9?o:o.ownerDocument,e===`http://www.w3.org/1999/xhtml`&&(e=ke(n)),e===`http://www.w3.org/1999/xhtml`?n===`script`?(e=c.createElement(`div`),e.innerHTML=`<script><\/script>`,e=e.removeChild(e.firstChild)):typeof i.is==`string`?e=c.createElement(n,{is:i.is}):(e=c.createElement(n),n===`select`&&(c=e,i.multiple?c.multiple=!0:i.size&&(c.size=i.size))):e=c.createElementNS(e,n),e[Pi]=t,e[Fi]=i,rc(e,t,!1,!1),t.stateNode=e;a:{switch(c=Be(n,i),n){case`dialog`:V(`cancel`,e),V(`close`,e),o=i;break;case`iframe`:case`object`:case`embed`:V(`load`,e),o=i;break;case`video`:case`audio`:for(o=0;o<ii.length;o++)V(ii[o],e);o=i;break;case`source`:V(`error`,e),o=i;break;case`img`:case`image`:case`link`:V(`error`,e),V(`load`,e),o=i;break;case`details`:V(`toggle`,e),o=i;break;case`input`:ve(e,i),o=_e(e,i),V(`invalid`,e);break;case`option`:o=i;break;case`select`:e._wrapperState={wasMultiple:!!i.multiple},o=M({},i,{value:void 0}),V(`invalid`,e);break;case`textarea`:Ee(e,i),o=Te(e,i),V(`invalid`,e);break;default:o=i}for(s in ze(n,o),l=o,l)if(l.hasOwnProperty(s)){var u=l[s];s===`style`?Le(e,u):s===`dangerouslySetInnerHTML`?(u=u?u.__html:void 0,u!=null&&Me(e,u)):s===`children`?typeof u==`string`?(n!==`textarea`||u!==``)&&Ne(e,u):typeof u==`number`&&Ne(e,``+u):s!==`suppressContentEditableWarning`&&s!==`suppressHydrationWarning`&&s!==`autoFocus`&&(a.hasOwnProperty(s)?u!=null&&s===`onScroll`&&V(`scroll`,e):u!=null&&S(e,s,u,c))}switch(n){case`input`:me(e),xe(e,i,!1);break;case`textarea`:me(e),Oe(e);break;case`option`:i.value!=null&&e.setAttribute(`value`,``+de(i.value));break;case`select`:e.multiple=!!i.multiple,s=i.value,s==null?i.defaultValue!=null&&we(e,!!i.multiple,i.defaultValue,!0):we(e,!!i.multiple,s,!1);break;default:typeof o.onClick==`function`&&(e.onclick=xi)}switch(n){case`button`:case`input`:case`select`:case`textarea`:i=!!i.autoFocus;break a;case`img`:i=!0;break a;default:i=!1}}i&&(t.flags|=4)}t.ref!==null&&(t.flags|=512,t.flags|=2097152)}return sc(t),null;case 6:if(e&&t.stateNode!=null)ac(e,t,e.memoizedProps,i);else{if(typeof i!=`string`&&t.stateNode===null)throw Error(r(166));if(n=uo(J.current),uo(co.current),ja(t)){if(i=t.stateNode,n=t.memoizedProps,i[Pi]=t,(s=i.nodeValue!==n)&&(e=Ca,e!==null))switch(e.tag){case 3:bi(i.nodeValue,n,!!(e.mode&1));break;case 5:!0!==e.memoizedProps.suppressHydrationWarning&&bi(i.nodeValue,n,!!(e.mode&1))}s&&(t.flags|=4)}else i=(n.nodeType===9?n:n.ownerDocument).createTextNode(i),i[Pi]=t,t.stateNode=i}return sc(t),null;case 13:if(H(Y),i=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(W&&wa!==null&&t.mode&1&&!(t.flags&128))Ma(),Na(),t.flags|=98560,s=!1;else if(s=ja(t),i!==null&&i.dehydrated!==null){if(e===null){if(!s)throw Error(r(318));if(s=t.memoizedState,s=s===null?null:s.dehydrated,!s)throw Error(r(317));s[Pi]=t}else Na(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;sc(t),s=!1}else Ta!==null&&(yl(Ta),Ta=null),s=!0;if(!s)return t.flags&65536?t:null}return t.flags&128?(t.lanes=n,t):(i=i!==null,i!==(e!==null&&e.memoizedState!==null)&&i&&(t.child.flags|=8192,t.mode&1&&(e===null||Y.current&1?qc===0&&(qc=3):kl())),t.updateQueue!==null&&(t.flags|=4),sc(t),null);case 4:return po(),e===null&&ui(t.stateNode.containerInfo),sc(t),null;case 10:return Ka(t.type._context),sc(t),null;case 17:return Qi(t.type)&&$i(),sc(t),null;case 19:if(H(Y),s=t.memoizedState,s===null)return sc(t),null;if(i=!!(t.flags&128),c=s.rendering,c===null)if(i)oc(s,!1);else{if(qc!==0||e!==null&&e.flags&128)for(e=t.child;e!==null;){if(c=go(e),c!==null){for(t.flags|=128,oc(s,!1),i=c.updateQueue,i!==null&&(t.updateQueue=i,t.flags|=4),t.subtreeFlags=0,i=n,n=t.child;n!==null;)s=n,e=i,s.flags&=14680066,c=s.alternate,c===null?(s.childLanes=0,s.lanes=e,s.child=null,s.subtreeFlags=0,s.memoizedProps=null,s.memoizedState=null,s.updateQueue=null,s.dependencies=null,s.stateNode=null):(s.childLanes=c.childLanes,s.lanes=c.lanes,s.child=c.child,s.subtreeFlags=0,s.deletions=null,s.memoizedProps=c.memoizedProps,s.memoizedState=c.memoizedState,s.updateQueue=c.updateQueue,s.type=c.type,e=c.dependencies,s.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),n=n.sibling;return U(Y,Y.current&1|2),t.child}e=e.sibling}s.tail!==null&&I()>tl&&(t.flags|=128,i=!0,oc(s,!1),t.lanes=4194304)}else{if(!i)if(e=go(c),e!==null){if(t.flags|=128,i=!0,n=e.updateQueue,n!==null&&(t.updateQueue=n,t.flags|=4),oc(s,!0),s.tail===null&&s.tailMode===`hidden`&&!c.alternate&&!W)return sc(t),null}else 2*I()-s.renderingStartTime>tl&&n!==1073741824&&(t.flags|=128,i=!0,oc(s,!1),t.lanes=4194304);s.isBackwards?(c.sibling=t.child,t.child=c):(n=s.last,n===null?t.child=c:n.sibling=c,s.last=c)}return s.tail===null?(sc(t),null):(t=s.tail,s.rendering=t,s.tail=t.sibling,s.renderingStartTime=I(),t.sibling=null,n=Y.current,U(Y,i?n&1|2:n&1),t);case 22:case 23:return Tl(),i=t.memoizedState!==null,e!==null&&e.memoizedState!==null!==i&&(t.flags|=8192),i&&t.mode&1?Gc&1073741824&&(sc(t),t.subtreeFlags&6&&(t.flags|=8192)):sc(t),null;case 24:return null;case 25:return null}throw Error(r(156,t.tag))}function lc(e,t){switch(Sa(t),t.tag){case 1:return Qi(t.type)&&$i(),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return po(),H(Yi),H(Ji),vo(),e=t.flags,e&65536&&!(e&128)?(t.flags=e&-65537|128,t):null;case 5:return ho(t),null;case 13:if(H(Y),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(r(340));Na()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return H(Y),null;case 4:return po(),null;case 10:return Ka(t.type._context),null;case 22:case 23:return Tl(),null;case 24:return null;default:return null}}var uc=!1,dc=!1,fc=typeof WeakSet==`function`?WeakSet:Set,Z=null;function pc(e,t){var n=e.ref;if(n!==null)if(typeof n==`function`)try{n(null)}catch(n){$(e,t,n)}else n.current=null}function mc(e,t,n){try{n()}catch(n){$(e,t,n)}}var hc=!1;function gc(e,t){if(Si=_n,e=Ir(),Lr(e)){if(`selectionStart`in e)var n={start:e.selectionStart,end:e.selectionEnd};else a:{n=(n=e.ownerDocument)&&n.defaultView||window;var i=n.getSelection&&n.getSelection();if(i&&i.rangeCount!==0){n=i.anchorNode;var a=i.anchorOffset,o=i.focusNode;i=i.focusOffset;try{n.nodeType,o.nodeType}catch{n=null;break a}var s=0,c=-1,l=-1,u=0,d=0,f=e,p=null;b:for(;;){for(var m;f!==n||a!==0&&f.nodeType!==3||(c=s+a),f!==o||i!==0&&f.nodeType!==3||(l=s+i),f.nodeType===3&&(s+=f.nodeValue.length),(m=f.firstChild)!==null;)p=f,f=m;for(;;){if(f===e)break b;if(p===n&&++u===a&&(c=s),p===o&&++d===i&&(l=s),(m=f.nextSibling)!==null)break;f=p,p=f.parentNode}f=m}n=c===-1||l===-1?null:{start:c,end:l}}else n=null}n||={start:0,end:0}}else n=null;for(Ci={focusedElem:e,selectionRange:n},_n=!1,Z=t;Z!==null;)if(t=Z,e=t.child,t.subtreeFlags&1028&&e!==null)e.return=t,Z=e;else for(;Z!==null;){t=Z;try{var h=t.alternate;if(t.flags&1024)switch(t.tag){case 0:case 11:case 15:break;case 1:if(h!==null){var g=h.memoizedProps,_=h.memoizedState,v=t.stateNode;v.__reactInternalSnapshotBeforeUpdate=v.getSnapshotBeforeUpdate(t.elementType===t.type?g:gs(t.type,g),_)}break;case 3:var y=t.stateNode.containerInfo;y.nodeType===1?y.textContent=``:y.nodeType===9&&y.documentElement&&y.removeChild(y.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(r(163))}}catch(e){$(t,t.return,e)}if(e=t.sibling,e!==null){e.return=t.return,Z=e;break}Z=t.return}return h=hc,hc=!1,h}function _c(e,t,n){var r=t.updateQueue;if(r=r===null?null:r.lastEffect,r!==null){var i=r=r.next;do{if((i.tag&e)===e){var a=i.destroy;i.destroy=void 0,a!==void 0&&mc(t,n,a)}i=i.next}while(i!==r)}}function vc(e,t){if(t=t.updateQueue,t=t===null?null:t.lastEffect,t!==null){var n=t=t.next;do{if((n.tag&e)===e){var r=n.create;n.destroy=r()}n=n.next}while(n!==t)}}function yc(e){var t=e.ref;if(t!==null){var n=e.stateNode;switch(e.tag){case 5:e=n;break;default:e=n}typeof t==`function`?t(e):t.current=e}}function bc(e){var t=e.alternate;t!==null&&(e.alternate=null,bc(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&(delete t[Pi],delete t[Fi],delete t[Li],delete t[Ri],delete t[zi])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function xc(e){return e.tag===5||e.tag===3||e.tag===4}function Sc(e){a:for(;;){for(;e.sibling===null;){if(e.return===null||xc(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2||e.child===null||e.tag===4)continue a;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Cc(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.nodeType===8?n.parentNode.insertBefore(e,t):n.insertBefore(e,t):(n.nodeType===8?(t=n.parentNode,t.insertBefore(e,n)):(t=n,t.appendChild(e)),n=n._reactRootContainer,n!=null||t.onclick!==null||(t.onclick=xi));else if(r!==4&&(e=e.child,e!==null))for(Cc(e,t,n),e=e.sibling;e!==null;)Cc(e,t,n),e=e.sibling}function wc(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.insertBefore(e,t):n.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(wc(e,t,n),e=e.sibling;e!==null;)wc(e,t,n),e=e.sibling}var Tc=null,Ec=!1;function Dc(e,t,n){for(n=n.child;n!==null;)Oc(e,t,n),n=n.sibling}function Oc(e,t,n){if(Dt&&typeof Dt.onCommitFiberUnmount==`function`)try{Dt.onCommitFiberUnmount(Et,n)}catch{}switch(n.tag){case 5:dc||pc(n,t);case 6:var r=Tc,i=Ec;Tc=null,Dc(e,t,n),Tc=r,Ec=i,Tc!==null&&(Ec?(e=Tc,n=n.stateNode,e.nodeType===8?e.parentNode.removeChild(n):e.removeChild(n)):Tc.removeChild(n.stateNode));break;case 18:Tc!==null&&(Ec?(e=Tc,n=n.stateNode,e.nodeType===8?Ai(e.parentNode,n):e.nodeType===1&&Ai(e,n),hn(e)):Ai(Tc,n.stateNode));break;case 4:r=Tc,i=Ec,Tc=n.stateNode.containerInfo,Ec=!0,Dc(e,t,n),Tc=r,Ec=i;break;case 0:case 11:case 14:case 15:if(!dc&&(r=n.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){i=r=r.next;do{var a=i,o=a.destroy;a=a.tag,o!==void 0&&(a&2||a&4)&&mc(n,t,o),i=i.next}while(i!==r)}Dc(e,t,n);break;case 1:if(!dc&&(pc(n,t),r=n.stateNode,typeof r.componentWillUnmount==`function`))try{r.props=n.memoizedProps,r.state=n.memoizedState,r.componentWillUnmount()}catch(e){$(n,t,e)}Dc(e,t,n);break;case 21:Dc(e,t,n);break;case 22:n.mode&1?(dc=(r=dc)||n.memoizedState!==null,Dc(e,t,n),dc=r):Dc(e,t,n);break;default:Dc(e,t,n)}}function kc(e){var t=e.updateQueue;if(t!==null){e.updateQueue=null;var n=e.stateNode;n===null&&(n=e.stateNode=new fc),t.forEach(function(t){var r=Hl.bind(null,e,t);n.has(t)||(n.add(t),t.then(r,r))})}}function Ac(e,t){var n=t.deletions;if(n!==null)for(var i=0;i<n.length;i++){var a=n[i];try{var o=e,s=t,c=s;a:for(;c!==null;){switch(c.tag){case 5:Tc=c.stateNode,Ec=!1;break a;case 3:Tc=c.stateNode.containerInfo,Ec=!0;break a;case 4:Tc=c.stateNode.containerInfo,Ec=!0;break a}c=c.return}if(Tc===null)throw Error(r(160));Oc(o,s,a),Tc=null,Ec=!1;var l=a.alternate;l!==null&&(l.return=null),a.return=null}catch(e){$(a,t,e)}}if(t.subtreeFlags&12854)for(t=t.child;t!==null;)jc(t,e),t=t.sibling}function jc(e,t){var n=e.alternate,i=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(Ac(t,e),Mc(e),i&4){try{_c(3,e,e.return),vc(3,e)}catch(t){$(e,e.return,t)}try{_c(5,e,e.return)}catch(t){$(e,e.return,t)}}break;case 1:Ac(t,e),Mc(e),i&512&&n!==null&&pc(n,n.return);break;case 5:if(Ac(t,e),Mc(e),i&512&&n!==null&&pc(n,n.return),e.flags&32){var a=e.stateNode;try{Ne(a,``)}catch(t){$(e,e.return,t)}}if(i&4&&(a=e.stateNode,a!=null)){var o=e.memoizedProps,s=n===null?o:n.memoizedProps,c=e.type,l=e.updateQueue;if(e.updateQueue=null,l!==null)try{c===`input`&&o.type===`radio`&&o.name!=null&&ye(a,o),Be(c,s);var u=Be(c,o);for(s=0;s<l.length;s+=2){var d=l[s],f=l[s+1];d===`style`?Le(a,f):d===`dangerouslySetInnerHTML`?Me(a,f):d===`children`?Ne(a,f):S(a,d,f,u)}switch(c){case`input`:be(a,o);break;case`textarea`:De(a,o);break;case`select`:var p=a._wrapperState.wasMultiple;a._wrapperState.wasMultiple=!!o.multiple;var m=o.value;m==null?p!==!!o.multiple&&(o.defaultValue==null?we(a,!!o.multiple,o.multiple?[]:``,!1):we(a,!!o.multiple,o.defaultValue,!0)):we(a,!!o.multiple,m,!1)}a[Fi]=o}catch(t){$(e,e.return,t)}}break;case 6:if(Ac(t,e),Mc(e),i&4){if(e.stateNode===null)throw Error(r(162));a=e.stateNode,o=e.memoizedProps;try{a.nodeValue=o}catch(t){$(e,e.return,t)}}break;case 3:if(Ac(t,e),Mc(e),i&4&&n!==null&&n.memoizedState.isDehydrated)try{hn(t.containerInfo)}catch(t){$(e,e.return,t)}break;case 4:Ac(t,e),Mc(e);break;case 13:Ac(t,e),Mc(e),a=e.child,a.flags&8192&&(o=a.memoizedState!==null,a.stateNode.isHidden=o,!o||a.alternate!==null&&a.alternate.memoizedState!==null||(el=I())),i&4&&kc(e);break;case 22:if(d=n!==null&&n.memoizedState!==null,e.mode&1?(dc=(u=dc)||d,Ac(t,e),dc=u):Ac(t,e),Mc(e),i&8192){if(u=e.memoizedState!==null,(e.stateNode.isHidden=u)&&!d&&e.mode&1)for(Z=e,d=e.child;d!==null;){for(f=Z=d;Z!==null;){switch(p=Z,m=p.child,p.tag){case 0:case 11:case 14:case 15:_c(4,p,p.return);break;case 1:pc(p,p.return);var h=p.stateNode;if(typeof h.componentWillUnmount==`function`){i=p,n=p.return;try{t=i,h.props=t.memoizedProps,h.state=t.memoizedState,h.componentWillUnmount()}catch(e){$(i,n,e)}}break;case 5:pc(p,p.return);break;case 22:if(p.memoizedState!==null){Ic(f);continue}}m===null?Ic(f):(m.return=p,Z=m)}d=d.sibling}a:for(d=null,f=e;;){if(f.tag===5){if(d===null){d=f;try{a=f.stateNode,u?(o=a.style,typeof o.setProperty==`function`?o.setProperty(`display`,`none`,`important`):o.display=`none`):(c=f.stateNode,l=f.memoizedProps.style,s=l!=null&&l.hasOwnProperty(`display`)?l.display:null,c.style.display=Ie(`display`,s))}catch(t){$(e,e.return,t)}}}else if(f.tag===6){if(d===null)try{f.stateNode.nodeValue=u?``:f.memoizedProps}catch(t){$(e,e.return,t)}}else if((f.tag!==22&&f.tag!==23||f.memoizedState===null||f===e)&&f.child!==null){f.child.return=f,f=f.child;continue}if(f===e)break a;for(;f.sibling===null;){if(f.return===null||f.return===e)break a;d===f&&(d=null),f=f.return}d===f&&(d=null),f.sibling.return=f.return,f=f.sibling}}break;case 19:Ac(t,e),Mc(e),i&4&&kc(e);break;case 21:break;default:Ac(t,e),Mc(e)}}function Mc(e){var t=e.flags;if(t&2){try{a:{for(var n=e.return;n!==null;){if(xc(n)){var i=n;break a}n=n.return}throw Error(r(160))}switch(i.tag){case 5:var a=i.stateNode;i.flags&32&&(Ne(a,``),i.flags&=-33),wc(e,Sc(e),a);break;case 3:case 4:var o=i.stateNode.containerInfo;Cc(e,Sc(e),o);break;default:throw Error(r(161))}}catch(t){$(e,e.return,t)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function Nc(e,t,n){Z=e,Pc(e,t,n)}function Pc(e,t,n){for(var r=!!(e.mode&1);Z!==null;){var i=Z,a=i.child;if(i.tag===22&&r){var o=i.memoizedState!==null||uc;if(!o){var s=i.alternate,c=s!==null&&s.memoizedState!==null||dc;s=uc;var l=dc;if(uc=o,(dc=c)&&!l)for(Z=i;Z!==null;)o=Z,c=o.child,o.tag===22&&o.memoizedState!==null||c===null?Lc(i):(c.return=o,Z=c);for(;a!==null;)Z=a,Pc(a,t,n),a=a.sibling;Z=i,uc=s,dc=l}Fc(e,t,n)}else i.subtreeFlags&8772&&a!==null?(a.return=i,Z=a):Fc(e,t,n)}}function Fc(e){for(;Z!==null;){var t=Z;if(t.flags&8772){var n=t.alternate;try{if(t.flags&8772)switch(t.tag){case 0:case 11:case 15:dc||vc(5,t);break;case 1:var i=t.stateNode;if(t.flags&4&&!dc)if(n===null)i.componentDidMount();else{var a=t.elementType===t.type?n.memoizedProps:gs(t.type,n.memoizedProps);i.componentDidUpdate(a,n.memoizedState,i.__reactInternalSnapshotBeforeUpdate)}var o=t.updateQueue;o!==null&&oo(t,o,i);break;case 3:var s=t.updateQueue;if(s!==null){if(n=null,t.child!==null)switch(t.child.tag){case 5:n=t.child.stateNode;break;case 1:n=t.child.stateNode}oo(t,s,n)}break;case 5:var c=t.stateNode;if(n===null&&t.flags&4){n=c;var l=t.memoizedProps;switch(t.type){case`button`:case`input`:case`select`:case`textarea`:l.autoFocus&&n.focus();break;case`img`:l.src&&(n.src=l.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(t.memoizedState===null){var u=t.alternate;if(u!==null){var d=u.memoizedState;if(d!==null){var f=d.dehydrated;f!==null&&hn(f)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(r(163))}dc||t.flags&512&&yc(t)}catch(e){$(t,t.return,e)}}if(t===e){Z=null;break}if(n=t.sibling,n!==null){n.return=t.return,Z=n;break}Z=t.return}}function Ic(e){for(;Z!==null;){var t=Z;if(t===e){Z=null;break}var n=t.sibling;if(n!==null){n.return=t.return,Z=n;break}Z=t.return}}function Lc(e){for(;Z!==null;){var t=Z;try{switch(t.tag){case 0:case 11:case 15:var n=t.return;try{vc(4,t)}catch(e){$(t,n,e)}break;case 1:var r=t.stateNode;if(typeof r.componentDidMount==`function`){var i=t.return;try{r.componentDidMount()}catch(e){$(t,i,e)}}var a=t.return;try{yc(t)}catch(e){$(t,a,e)}break;case 5:var o=t.return;try{yc(t)}catch(e){$(t,o,e)}}}catch(e){$(t,t.return,e)}if(t===e){Z=null;break}var s=t.sibling;if(s!==null){s.return=t.return,Z=s;break}Z=t.return}}var Rc=Math.ceil,zc=C.ReactCurrentDispatcher,Bc=C.ReactCurrentOwner,Vc=C.ReactCurrentBatchConfig,Q=0,Hc=null,Uc=null,Wc=0,Gc=0,Kc=Ki(0),qc=0,Jc=null,Yc=0,Xc=0,Zc=0,Qc=null,$c=null,el=0,tl=1/0,nl=null,rl=!1,il=null,al=null,ol=!1,sl=null,cl=0,ll=0,ul=null,dl=-1,fl=0;function pl(){return Q&6?I():dl===-1?dl=I():dl}function ml(e){return e.mode&1?Q&2&&Wc!==0?Wc&-Wc:Fa.transition===null?(e=L,e===0?(e=window.event,e=e===void 0?16:Cn(e.type),e):e):(fl===0&&(fl=Bt()),fl):1}function hl(e,t,n,i){if(50<ll)throw ll=0,ul=null,Error(r(185));Ht(e,n,i),(!(Q&2)||e!==Hc)&&(e===Hc&&(!(Q&2)&&(Xc|=n),qc===4&&xl(e,Wc)),gl(e,i),n===1&&Q===0&&!(t.mode&1)&&(tl=I()+500,aa&&la()))}function gl(e,t){var n=e.callbackNode;Rt(e,t);var r=It(e,e===Hc?Wc:0);if(r===0)n!==null&&_t(n),e.callbackNode=null,e.callbackPriority=0;else if(t=r&-r,e.callbackPriority!==t){if(n!=null&&_t(n),t===1)e.tag===0?ca(Sl.bind(null,e)):sa(Sl.bind(null,e)),Oi(function(){!(Q&6)&&la()}),n=null;else{switch(Gt(r)){case 1:n=xt;break;case 4:n=St;break;case 16:n=Ct;break;case 536870912:n=Tt;break;default:n=Ct}n=Wl(n,_l.bind(null,e))}e.callbackPriority=t,e.callbackNode=n}}function _l(e,t){if(dl=-1,fl=0,Q&6)throw Error(r(327));var n=e.callbackNode;if(Ll()&&e.callbackNode!==n)return null;var i=It(e,e===Hc?Wc:0);if(i===0)return null;if(i&30||(i&e.expiredLanes)!==0||t)t=Al(e,i);else{t=i;var a=Q;Q|=2;var o=Ol();(Hc!==e||Wc!==t)&&(nl=null,tl=I()+500,El(e,t));do try{Ml();break}catch(t){Dl(e,t)}while(1);Ga(),zc.current=o,Q=a,Uc===null?(Hc=null,Wc=0,t=qc):t=0}if(t!==0){if(t===2&&(a=zt(e),a!==0&&(i=a,t=vl(e,a))),t===1)throw n=Jc,El(e,0),xl(e,i),gl(e,I()),n;if(t===6)xl(e,i);else{if(a=e.current.alternate,!(i&30)&&!bl(a)&&(t=Al(e,i),t===2&&(o=zt(e),o!==0&&(i=o,t=vl(e,o))),t===1))throw n=Jc,El(e,0),xl(e,i),gl(e,I()),n;switch(e.finishedWork=a,e.finishedLanes=i,t){case 0:case 1:throw Error(r(345));case 2:Fl(e,$c,nl);break;case 3:if(xl(e,i),(i&130023424)===i&&(t=el+500-I(),10<t)){if(It(e,0)!==0)break;if(a=e.suspendedLanes,(a&i)!==i){pl(),e.pingedLanes|=e.suspendedLanes&a;break}e.timeoutHandle=Ti(Fl.bind(null,e,$c,nl),t);break}Fl(e,$c,nl);break;case 4:if(xl(e,i),(i&4194240)===i)break;for(t=e.eventTimes,a=-1;0<i;){var s=31-kt(i);o=1<<s,s=t[s],s>a&&(a=s),i&=~o}if(i=a,i=I()-i,i=(120>i?120:480>i?480:1080>i?1080:1920>i?1920:3e3>i?3e3:4320>i?4320:1960*Rc(i/1960))-i,10<i){e.timeoutHandle=Ti(Fl.bind(null,e,$c,nl),i);break}Fl(e,$c,nl);break;case 5:Fl(e,$c,nl);break;default:throw Error(r(329))}}}return gl(e,I()),e.callbackNode===n?_l.bind(null,e):null}function vl(e,t){var n=Qc;return e.current.memoizedState.isDehydrated&&(El(e,t).flags|=256),e=Al(e,t),e!==2&&(t=$c,$c=n,t!==null&&yl(t)),e}function yl(e){$c===null?$c=e:$c.push.apply($c,e)}function bl(e){for(var t=e;;){if(t.flags&16384){var n=t.updateQueue;if(n!==null&&(n=n.stores,n!==null))for(var r=0;r<n.length;r++){var i=n[r],a=i.getSnapshot;i=i.value;try{if(!jr(a(),i))return!1}catch{return!1}}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function xl(e,t){for(t&=~Zc,t&=~Xc,e.suspendedLanes|=t,e.pingedLanes&=~t,e=e.expirationTimes;0<t;){var n=31-kt(t),r=1<<n;e[n]=-1,t&=~r}}function Sl(e){if(Q&6)throw Error(r(327));Ll();var t=It(e,0);if(!(t&1))return gl(e,I()),null;var n=Al(e,t);if(e.tag!==0&&n===2){var i=zt(e);i!==0&&(t=i,n=vl(e,i))}if(n===1)throw n=Jc,El(e,0),xl(e,t),gl(e,I()),n;if(n===6)throw Error(r(345));return e.finishedWork=e.current.alternate,e.finishedLanes=t,Fl(e,$c,nl),gl(e,I()),null}function Cl(e,t){var n=Q;Q|=1;try{return e(t)}finally{Q=n,Q===0&&(tl=I()+500,aa&&la())}}function wl(e){sl!==null&&sl.tag===0&&!(Q&6)&&Ll();var t=Q;Q|=1;var n=Vc.transition,r=L;try{if(Vc.transition=null,L=1,e)return e()}finally{L=r,Vc.transition=n,Q=t,!(Q&6)&&la()}}function Tl(){Gc=Kc.current,H(Kc)}function El(e,t){e.finishedWork=null,e.finishedLanes=0;var n=e.timeoutHandle;if(n!==-1&&(e.timeoutHandle=-1,Ei(n)),Uc!==null)for(n=Uc.return;n!==null;){var r=n;switch(Sa(r),r.tag){case 1:r=r.type.childContextTypes,r!=null&&$i();break;case 3:po(),H(Yi),H(Ji),vo();break;case 5:ho(r);break;case 4:po();break;case 13:H(Y);break;case 19:H(Y);break;case 10:Ka(r.type._context);break;case 22:case 23:Tl()}n=n.return}if(Hc=e,Uc=e=Yl(e.current,null),Wc=Gc=t,qc=0,Jc=null,Zc=Xc=Yc=0,$c=Qc=null,Ya!==null){for(t=0;t<Ya.length;t++)if(n=Ya[t],r=n.interleaved,r!==null){n.interleaved=null;var i=r.next,a=n.pending;if(a!==null){var o=a.next;a.next=i,r.next=o}n.pending=r}Ya=null}return e}function Dl(e,t){do{var n=Uc;try{if(Ga(),yo.current=fs,wo){for(var i=X.memoizedState;i!==null;){var a=i.queue;a!==null&&(a.pending=null),i=i.next}wo=!1}if(xo=0,Co=So=X=null,To=!1,Eo=0,Bc.current=null,n===null||n.return===null){qc=1,Jc=t,Uc=null;break}a:{var o=e,s=n.return,c=n,l=t;if(t=Wc,c.flags|=32768,typeof l==`object`&&l&&typeof l.then==`function`){var u=l,d=c,f=d.tag;if(!(d.mode&1)&&(f===0||f===11||f===15)){var p=d.alternate;p?(d.updateQueue=p.updateQueue,d.memoizedState=p.memoizedState,d.lanes=p.lanes):(d.updateQueue=null,d.memoizedState=null)}var m=As(s);if(m!==null){m.flags&=-257,js(m,s,c,o,t),m.mode&1&&ks(o,u,t),t=m,l=u;var h=t.updateQueue;if(h===null){var g=new Set;g.add(l),t.updateQueue=g}else h.add(l);break a}if(!(t&1)){ks(o,u,t),kl();break a}l=Error(r(426))}else if(W&&c.mode&1){var _=As(s);if(_!==null){!(_.flags&65536)&&(_.flags|=256),js(_,s,c,o,t),Pa(Cs(l,c));break a}}o=l=Cs(l,c),qc!==4&&(qc=2),Qc===null?Qc=[o]:Qc.push(o),o=s;do{switch(o.tag){case 3:o.flags|=65536,t&=-t,o.lanes|=t;var v=Ds(o,l,t);io(o,v);break a;case 1:c=l;var y=o.type,b=o.stateNode;if(!(o.flags&128)&&(typeof y.getDerivedStateFromError==`function`||b!==null&&typeof b.componentDidCatch==`function`&&(al===null||!al.has(b)))){o.flags|=65536,t&=-t,o.lanes|=t;var x=Os(o,c,t);io(o,x);break a}}o=o.return}while(o!==null)}Pl(n)}catch(e){t=e,Uc===n&&n!==null&&(Uc=n=n.return);continue}break}while(1)}function Ol(){var e=zc.current;return zc.current=fs,e===null?fs:e}function kl(){(qc===0||qc===3||qc===2)&&(qc=4),Hc===null||!(Yc&268435455)&&!(Xc&268435455)||xl(Hc,Wc)}function Al(e,t){var n=Q;Q|=2;var i=Ol();(Hc!==e||Wc!==t)&&(nl=null,El(e,t));do try{jl();break}catch(t){Dl(e,t)}while(1);if(Ga(),Q=n,zc.current=i,Uc!==null)throw Error(r(261));return Hc=null,Wc=0,qc}function jl(){for(;Uc!==null;)Nl(Uc)}function Ml(){for(;Uc!==null&&!vt();)Nl(Uc)}function Nl(e){var t=Ul(e.alternate,e,Gc);e.memoizedProps=e.pendingProps,t===null?Pl(e):Uc=t,Bc.current=null}function Pl(e){var t=e;do{var n=t.alternate;if(e=t.return,t.flags&32768){if(n=lc(n,t),n!==null){n.flags&=32767,Uc=n;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{qc=6,Uc=null;return}}else if(n=cc(n,t,Gc),n!==null){Uc=n;return}if(t=t.sibling,t!==null){Uc=t;return}Uc=t=e}while(t!==null);qc===0&&(qc=5)}function Fl(e,t,n){var r=L,i=Vc.transition;try{Vc.transition=null,L=1,Il(e,t,n,r)}finally{Vc.transition=i,L=r}return null}function Il(e,t,n,i){do Ll();while(sl!==null);if(Q&6)throw Error(r(327));n=e.finishedWork;var a=e.finishedLanes;if(n===null)return null;if(e.finishedWork=null,e.finishedLanes=0,n===e.current)throw Error(r(177));e.callbackNode=null,e.callbackPriority=0;var o=n.lanes|n.childLanes;if(Ut(e,o),e===Hc&&(Uc=Hc=null,Wc=0),!(n.subtreeFlags&2064)&&!(n.flags&2064)||ol||(ol=!0,Wl(Ct,function(){return Ll(),null})),o=!!(n.flags&15990),n.subtreeFlags&15990||o){o=Vc.transition,Vc.transition=null;var s=L;L=1;var c=Q;Q|=4,Bc.current=null,gc(e,n),jc(n,e),Rr(Ci),_n=!!Si,Ci=Si=null,e.current=n,Nc(n,e,a),yt(),Q=c,L=s,Vc.transition=o}else e.current=n;if(ol&&(ol=!1,sl=e,cl=a),o=e.pendingLanes,o===0&&(al=null),Ot(n.stateNode,i),gl(e,I()),t!==null)for(i=e.onRecoverableError,n=0;n<t.length;n++)a=t[n],i(a.value,{componentStack:a.stack,digest:a.digest});if(rl)throw rl=!1,e=il,il=null,e;return cl&1&&e.tag!==0&&Ll(),o=e.pendingLanes,o&1?e===ul?ll++:(ll=0,ul=e):ll=0,la(),null}function Ll(){if(sl!==null){var e=Gt(cl),t=Vc.transition,n=L;try{if(Vc.transition=null,L=16>e?16:e,sl===null)var i=!1;else{if(e=sl,sl=null,cl=0,Q&6)throw Error(r(331));var a=Q;for(Q|=4,Z=e.current;Z!==null;){var o=Z,s=o.child;if(Z.flags&16){var c=o.deletions;if(c!==null){for(var l=0;l<c.length;l++){var u=c[l];for(Z=u;Z!==null;){var d=Z;switch(d.tag){case 0:case 11:case 15:_c(8,d,o)}var f=d.child;if(f!==null)f.return=d,Z=f;else for(;Z!==null;){d=Z;var p=d.sibling,m=d.return;if(bc(d),d===u){Z=null;break}if(p!==null){p.return=m,Z=p;break}Z=m}}}var h=o.alternate;if(h!==null){var g=h.child;if(g!==null){h.child=null;do{var _=g.sibling;g.sibling=null,g=_}while(g!==null)}}Z=o}}if(o.subtreeFlags&2064&&s!==null)s.return=o,Z=s;else b:for(;Z!==null;){if(o=Z,o.flags&2048)switch(o.tag){case 0:case 11:case 15:_c(9,o,o.return)}var v=o.sibling;if(v!==null){v.return=o.return,Z=v;break b}Z=o.return}}var y=e.current;for(Z=y;Z!==null;){s=Z;var b=s.child;if(s.subtreeFlags&2064&&b!==null)b.return=s,Z=b;else b:for(s=y;Z!==null;){if(c=Z,c.flags&2048)try{switch(c.tag){case 0:case 11:case 15:vc(9,c)}}catch(e){$(c,c.return,e)}if(c===s){Z=null;break b}var x=c.sibling;if(x!==null){x.return=c.return,Z=x;break b}Z=c.return}}if(Q=a,la(),Dt&&typeof Dt.onPostCommitFiberRoot==`function`)try{Dt.onPostCommitFiberRoot(Et,e)}catch{}i=!0}return i}finally{L=n,Vc.transition=t}}return!1}function Rl(e,t,n){t=Cs(n,t),t=Ds(e,t,1),e=q(e,t,1),t=pl(),e!==null&&(Ht(e,1,t),gl(e,t))}function $(e,t,n){if(e.tag===3)Rl(e,e,n);else for(;t!==null;){if(t.tag===3){Rl(t,e,n);break}if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError==`function`||typeof r.componentDidCatch==`function`&&(al===null||!al.has(r))){e=Cs(n,e),e=Os(t,e,1),t=q(t,e,1),e=pl(),t!==null&&(Ht(t,1,e),gl(t,e));break}}t=t.return}}function zl(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),t=pl(),e.pingedLanes|=e.suspendedLanes&n,Hc===e&&(Wc&n)===n&&(qc===4||qc===3&&(Wc&130023424)===Wc&&500>I()-el?El(e,0):Zc|=n),gl(e,t)}function Bl(e,t){t===0&&(e.mode&1?(t=Pt,Pt<<=1,!(Pt&130023424)&&(Pt=4194304)):t=1);var n=pl();e=Qa(e,t),e!==null&&(Ht(e,t,n),gl(e,n))}function Vl(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),Bl(e,n)}function Hl(e,t){var n=0;switch(e.tag){case 13:var i=e.stateNode,a=e.memoizedState;a!==null&&(n=a.retryLane);break;case 19:i=e.stateNode;break;default:throw Error(r(314))}i!==null&&i.delete(t),Bl(e,n)}var Ul=function(e,t,n){if(e!==null)if(e.memoizedProps!==t.pendingProps||Yi.current)Ns=!0;else{if((e.lanes&n)===0&&!(t.flags&128))return Ns=!1,nc(e,t,n);Ns=!!(e.flags&131072)}else Ns=!1,W&&t.flags&1048576&&ba(t,pa,t.index);switch(t.lanes=0,t.tag){case 2:var i=t.type;ec(e,t),e=t.pendingProps;var a=Zi(t,Ji.current);qa(t,n),a=Ao(null,t,i,e,a,n);var o=jo();return t.flags|=1,typeof a==`object`&&a&&typeof a.render==`function`&&a.$$typeof===void 0?(t.tag=1,t.memoizedState=null,t.updateQueue=null,Qi(i)?(o=!0,na(t)):o=!1,t.memoizedState=a.state!==null&&a.state!==void 0?a.state:null,eo(t),a.updater=vs,t.stateNode=a,a._reactInternals=t,Ss(t,i,e,n),t=Hs(null,t,i,!0,o,n)):(t.tag=0,W&&o&&xa(t),Ps(null,t,a,n),t=t.child),t;case 16:i=t.elementType;a:{switch(ec(e,t),e=t.pendingProps,a=i._init,i=a(i._payload),t.type=i,a=t.tag=Jl(i),e=gs(i,e),a){case 0:t=Bs(null,t,i,e,n);break a;case 1:t=Vs(null,t,i,e,n);break a;case 11:t=Fs(null,t,i,e,n);break a;case 14:t=Is(null,t,i,gs(i.type,e),n);break a}throw Error(r(306,i,``))}return t;case 0:return i=t.type,a=t.pendingProps,a=t.elementType===i?a:gs(i,a),Bs(e,t,i,a,n);case 1:return i=t.type,a=t.pendingProps,a=t.elementType===i?a:gs(i,a),Vs(e,t,i,a,n);case 3:a:{if(Us(t),e===null)throw Error(r(387));i=t.pendingProps,o=t.memoizedState,a=o.element,to(e,t),ao(t,i,null,n);var s=t.memoizedState;if(i=s.element,o.isDehydrated)if(o={element:i,isDehydrated:!1,cache:s.cache,pendingSuspenseBoundaries:s.pendingSuspenseBoundaries,transitions:s.transitions},t.updateQueue.baseState=o,t.memoizedState=o,t.flags&256){a=Cs(Error(r(423)),t),t=Ws(e,t,i,n,a);break a}else if(i!==a){a=Cs(Error(r(424)),t),t=Ws(e,t,i,n,a);break a}else for(wa=ji(t.stateNode.containerInfo.firstChild),Ca=t,W=!0,Ta=null,n=Ba(t,null,i,n),t.child=n;n;)n.flags=n.flags&-3|4096,n=n.sibling;else{if(Na(),i===a){t=tc(e,t,n);break a}Ps(e,t,i,n)}t=t.child}return t;case 5:return mo(t),e===null&&ka(t),i=t.type,a=t.pendingProps,o=e===null?null:e.memoizedProps,s=a.children,wi(i,a)?s=null:o!==null&&wi(i,o)&&(t.flags|=32),zs(e,t),Ps(e,t,s,n),t.child;case 6:return e===null&&ka(t),null;case 13:return qs(e,t,n);case 4:return fo(t,t.stateNode.containerInfo),i=t.pendingProps,e===null?t.child=za(t,null,i,n):Ps(e,t,i,n),t.child;case 11:return i=t.type,a=t.pendingProps,a=t.elementType===i?a:gs(i,a),Fs(e,t,i,a,n);case 7:return Ps(e,t,t.pendingProps,n),t.child;case 8:return Ps(e,t,t.pendingProps.children,n),t.child;case 12:return Ps(e,t,t.pendingProps.children,n),t.child;case 10:a:{if(i=t.type._context,a=t.pendingProps,o=t.memoizedProps,s=a.value,U(Va,i._currentValue),i._currentValue=s,o!==null)if(jr(o.value,s)){if(o.children===a.children&&!Yi.current){t=tc(e,t,n);break a}}else for(o=t.child,o!==null&&(o.return=t);o!==null;){var c=o.dependencies;if(c!==null){s=o.child;for(var l=c.firstContext;l!==null;){if(l.context===i){if(o.tag===1){l=no(-1,n&-n),l.tag=2;var u=o.updateQueue;if(u!==null){u=u.shared;var d=u.pending;d===null?l.next=l:(l.next=d.next,d.next=l),u.pending=l}}o.lanes|=n,l=o.alternate,l!==null&&(l.lanes|=n),K(o.return,n,t),c.lanes|=n;break}l=l.next}}else if(o.tag===10)s=o.type===t.type?null:o.child;else if(o.tag===18){if(s=o.return,s===null)throw Error(r(341));s.lanes|=n,c=s.alternate,c!==null&&(c.lanes|=n),K(s,n,t),s=o.sibling}else s=o.child;if(s!==null)s.return=o;else for(s=o;s!==null;){if(s===t){s=null;break}if(o=s.sibling,o!==null){o.return=s.return,s=o;break}s=s.return}o=s}Ps(e,t,a.children,n),t=t.child}return t;case 9:return a=t.type,i=t.pendingProps.children,qa(t,n),a=Ja(a),i=i(a),t.flags|=1,Ps(e,t,i,n),t.child;case 14:return i=t.type,a=gs(i,t.pendingProps),a=gs(i.type,a),Is(e,t,i,a,n);case 15:return Ls(e,t,t.type,t.pendingProps,n);case 17:return i=t.type,a=t.pendingProps,a=t.elementType===i?a:gs(i,a),ec(e,t),t.tag=1,Qi(i)?(e=!0,na(t)):e=!1,qa(t,n),bs(t,i,a),Ss(t,i,a,n),Hs(null,t,i,!0,e,n);case 19:return $s(e,t,n);case 22:return Rs(e,t,n)}throw Error(r(156,t.tag))};function Wl(e,t){return gt(e,t)}function Gl(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Kl(e,t,n,r){return new Gl(e,t,n,r)}function ql(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Jl(e){if(typeof e==`function`)return+!!ql(e);if(e!=null){if(e=e.$$typeof,e===re)return 11;if(e===k)return 14}return 2}function Yl(e,t){var n=e.alternate;return n===null?(n=Kl(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&14680064,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n}function Xl(e,t,n,i,a,o){var s=2;if(i=e,typeof e==`function`)ql(e)&&(s=1);else if(typeof e==`string`)s=5;else a:switch(e){case ee:return Zl(n.children,a,o,t);case te:s=8,a|=8;break;case ne:return e=Kl(12,n,t,a|2),e.elementType=ne,e.lanes=o,e;case O:return e=Kl(13,n,t,a),e.elementType=O,e.lanes=o,e;case ie:return e=Kl(19,n,t,a),e.elementType=ie,e.lanes=o,e;case j:return Ql(n,a,o,t);default:if(typeof e==`object`&&e)switch(e.$$typeof){case E:s=10;break a;case D:s=9;break a;case re:s=11;break a;case k:s=14;break a;case A:s=16,i=null;break a}throw Error(r(130,e==null?e:typeof e,``))}return t=Kl(s,n,t,a),t.elementType=e,t.type=i,t.lanes=o,t}function Zl(e,t,n,r){return e=Kl(7,e,r,t),e.lanes=n,e}function Ql(e,t,n,r){return e=Kl(22,e,r,t),e.elementType=j,e.lanes=n,e.stateNode={isHidden:!1},e}function $l(e,t,n){return e=Kl(6,e,null,t),e.lanes=n,e}function eu(e,t,n){return t=Kl(4,e.children===null?[]:e.children,e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}function tu(e,t,n,r,i){this.tag=t,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=Vt(0),this.expirationTimes=Vt(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Vt(0),this.identifierPrefix=r,this.onRecoverableError=i,this.mutableSourceEagerHydrationData=null}function nu(e,t,n,r,i,a,o,s,c){return e=new tu(e,t,n,s,c),t===1?(t=1,!0===a&&(t|=8)):t=0,a=Kl(3,null,null,t),e.current=a,a.stateNode=e,a.memoizedState={element:r,isDehydrated:n,cache:null,transitions:null,pendingSuspenseBoundaries:null},eo(a),e}function ru(e,t,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:T,key:r==null?null:``+r,children:e,containerInfo:t,implementation:n}}function iu(e){if(!e)return qi;e=e._reactInternals;a:{if(ut(e)!==e||e.tag!==1)throw Error(r(170));var t=e;do{switch(t.tag){case 3:t=t.stateNode.context;break a;case 1:if(Qi(t.type)){t=t.stateNode.__reactInternalMemoizedMergedChildContext;break a}}t=t.return}while(t!==null);throw Error(r(171))}if(e.tag===1){var n=e.type;if(Qi(n))return ta(e,n,t)}return t}function au(e,t,n,r,i,a,o,s,c){return e=nu(n,r,!0,e,i,a,o,s,c),e.context=iu(null),n=e.current,r=pl(),i=ml(n),a=no(r,i),a.callback=t??null,q(n,a,i),e.current.lanes=i,Ht(e,i,r),gl(e,r),e}function ou(e,t,n,r){var i=t.current,a=pl(),o=ml(i);return n=iu(n),t.context===null?t.context=n:t.pendingContext=n,t=no(a,o),t.payload={element:e},r=r===void 0?null:r,r!==null&&(t.callback=r),e=q(i,t,o),e!==null&&(hl(e,i,o,a),ro(e,i,o)),o}function su(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function cu(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function lu(e,t){cu(e,t),(e=e.alternate)&&cu(e,t)}function uu(){return null}var du=typeof reportError==`function`?reportError:function(e){console.error(e)};function fu(e){this._internalRoot=e}pu.prototype.render=fu.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(r(409));ou(e,t,null,null)},pu.prototype.unmount=fu.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;wl(function(){ou(null,e,null,null)}),t[Ii]=null}};function pu(e){this._internalRoot=e}pu.prototype.unstable_scheduleHydration=function(e){if(e){var t=Yt();e={blockedOn:null,target:e,priority:t};for(var n=0;n<an.length&&t!==0&&t<an[n].priority;n++);an.splice(n,0,e),n===0&&un(e)}};function mu(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function hu(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==` react-mount-point-unstable `))}function gu(){}function _u(e,t,n,r,i){if(i){if(typeof r==`function`){var a=r;r=function(){var e=su(o);a.call(e)}}var o=au(t,r,e,0,null,!1,!1,``,gu);return e._reactRootContainer=o,e[Ii]=o.current,ui(e.nodeType===8?e.parentNode:e),wl(),o}for(;i=e.lastChild;)e.removeChild(i);if(typeof r==`function`){var s=r;r=function(){var e=su(c);s.call(e)}}var c=nu(e,0,!1,null,null,!1,!1,``,gu);return e._reactRootContainer=c,e[Ii]=c.current,ui(e.nodeType===8?e.parentNode:e),wl(function(){ou(t,c,n,r)}),c}function vu(e,t,n,r,i){var a=n._reactRootContainer;if(a){var o=a;if(typeof i==`function`){var s=i;i=function(){var e=su(o);s.call(e)}}ou(t,o,e,i)}else o=_u(n,t,e,i,r);return su(o)}Kt=function(e){switch(e.tag){case 3:var t=e.stateNode;if(t.current.memoizedState.isDehydrated){var n=Ft(t.pendingLanes);n!==0&&(Wt(t,n|1),gl(t,I()),!(Q&6)&&(tl=I()+500,la()))}break;case 13:wl(function(){var t=Qa(e,1);t!==null&&hl(t,e,1,pl())}),lu(e,1)}},qt=function(e){if(e.tag===13){var t=Qa(e,134217728);t!==null&&hl(t,e,134217728,pl()),lu(e,134217728)}},Jt=function(e){if(e.tag===13){var t=ml(e),n=Qa(e,t);n!==null&&hl(n,e,t,pl()),lu(e,t)}},Yt=function(){return L},Xt=function(e,t){var n=L;try{return L=e,t()}finally{L=n}},Ue=function(e,t,n){switch(t){case`input`:if(be(e,n),t=n.name,n.type===`radio`&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll(`input[name=`+JSON.stringify(``+t)+`][type="radio"]`),t=0;t<n.length;t++){var i=n[t];if(i!==e&&i.form===e.form){var a=Ui(i);if(!a)throw Error(r(90));he(i),be(i,a)}}}break;case`textarea`:De(e,n);break;case`select`:t=n.value,t!=null&&we(e,!!n.multiple,t,!1)}},Ye=Cl,Xe=wl;var yu={usingClientEntryPoint:!1,Events:[Vi,Hi,Ui,qe,Je,Cl]},bu={findFiberByHostInstance:Bi,bundleType:0,version:`18.3.1`,rendererPackageName:`react-dom`},xu={bundleType:bu.bundleType,version:bu.version,rendererPackageName:bu.rendererPackageName,rendererConfig:bu.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:C.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=mt(e),e===null?null:e.stateNode},findFiberByHostInstance:bu.findFiberByHostInstance||uu,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:`18.3.1-next-f1338f8080-20240426`};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`){var Su=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!Su.isDisabled&&Su.supportsFiber)try{Et=Su.inject(xu),Dt=Su}catch{}}e.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=yu,e.createPortal=function(e,t){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!mu(t))throw Error(r(200));return ru(e,t,null,n)},e.createRoot=function(e,t){if(!mu(e))throw Error(r(299));var n=!1,i=``,a=du;return t!=null&&(!0===t.unstable_strictMode&&(n=!0),t.identifierPrefix!==void 0&&(i=t.identifierPrefix),t.onRecoverableError!==void 0&&(a=t.onRecoverableError)),t=nu(e,1,!1,null,null,n,!1,i,a),e[Ii]=t.current,ui(e.nodeType===8?e.parentNode:e),new fu(t)},e.findDOMNode=function(e){if(e==null)return null;if(e.nodeType===1)return e;var t=e._reactInternals;if(t===void 0)throw typeof e.render==`function`?Error(r(188)):(e=Object.keys(e).join(`,`),Error(r(268,e)));return e=mt(t),e=e===null?null:e.stateNode,e},e.flushSync=function(e){return wl(e)},e.hydrate=function(e,t,n){if(!hu(t))throw Error(r(200));return vu(null,e,t,!0,n)},e.hydrateRoot=function(e,t,n){if(!mu(e))throw Error(r(405));var i=n!=null&&n.hydratedSources||null,a=!1,o=``,s=du;if(n!=null&&(!0===n.unstable_strictMode&&(a=!0),n.identifierPrefix!==void 0&&(o=n.identifierPrefix),n.onRecoverableError!==void 0&&(s=n.onRecoverableError)),t=au(t,null,e,1,n??null,a,!1,o,s),e[Ii]=t.current,ui(e),i)for(e=0;e<i.length;e++)n=i[e],a=n._getVersion,a=a(n._source),t.mutableSourceEagerHydrationData==null?t.mutableSourceEagerHydrationData=[n,a]:t.mutableSourceEagerHydrationData.push(n,a);return new pu(t)},e.render=function(e,t,n){if(!hu(t))throw Error(r(200));return vu(null,e,t,!1,n)},e.unmountComponentAtNode=function(e){if(!hu(e))throw Error(r(40));return e._reactRootContainer?(wl(function(){vu(null,null,e,!1,function(){e._reactRootContainer=null,e[Ii]=null})}),!0):!1},e.unstable_batchedUpdates=Cl,e.unstable_renderSubtreeIntoContainer=function(e,t,n,i){if(!hu(n))throw Error(r(200));if(e==null||e._reactInternals===void 0)throw Error(r(38));return vu(e,t,n,!1,i)},e.version=`18.3.1-next-f1338f8080-20240426`})),h=o(((e,t)=>{function n(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>`u`||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=`function`))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=m()})),g=o((e=>{var t=h();e.createRoot=t.createRoot,e.hydrateRoot=t.hydrateRoot})),_=c(d(),1),v=g(),y=`modulepreload`,b=function(e){return`/`+e},x={},S=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e=document.getElementsByTagName(`link`),i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?import.meta.resolve(e):new URL(e,import.meta.url).href}r=o(t.map(t=>{if(t=b(t,n),t=s(t),t in x)return;x[t]=!0;let r=t.endsWith(`.css`);for(let n=e.length-1;n>=0;n--){let i=e[n];if(i.href===t&&(!r||i.rel===`stylesheet`))return}let i=document.createElement(`link`);if(i.rel=r?`stylesheet`:y,r||(i.as=`script`),i.crossOrigin=``,i.href=t,a&&i.setAttribute(`nonce`,a),document.head.appendChild(i),r)return new Promise((e,n)=>{i.addEventListener(`load`,e),i.addEventListener(`error`,()=>n(Error(`Unable to preload CSS for ${t}`)))})}))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},C=/^(?:[a-z][a-z0-9+.-]*:|[\\/]{2})/i,w=/^[\\/]{2}/;function T(e,t){return t+e.replace(/\\/g,`/`)}var ee=`popstate`;function te(e){return typeof e==`object`&&!!e&&`pathname`in e&&`search`in e&&`hash`in e&&`state`in e&&`key`in e}function ne(e={}){function t(e,t){let n=t.state?.masked,{pathname:r,search:i,hash:a}=n||e.location;return ie(``,{pathname:r,search:i,hash:a},t.state&&t.state.usr||null,t.state&&t.state.key||`default`,n?{pathname:e.location.pathname,search:e.location.search,hash:e.location.hash}:void 0)}function n(e,t){return typeof t==`string`?t:k(t)}return j(t,n,null,e)}function E(e,t){if(e===!1||e==null)throw Error(t)}function D(e,t){if(!e){typeof console<`u`&&console.warn(t);try{throw Error(t)}catch{}}}function re(){return Math.random().toString(36).substring(2,10)}function O(e,t){return{usr:e.state,key:e.key,idx:t,masked:e.mask?{pathname:e.pathname,search:e.search,hash:e.hash}:void 0}}function ie(e,t,n=null,r,i){return{pathname:typeof e==`string`?e:e.pathname,search:``,hash:``,...typeof t==`string`?A(t):t,state:n,key:t&&t.key||r||re(),mask:i}}function k({pathname:e=`/`,search:t=``,hash:n=``}){return t&&t!==`?`&&(e+=t.charAt(0)===`?`?t:`?`+t),n&&n!==`#`&&(e+=n.charAt(0)===`#`?n:`#`+n),e}function A(e){let t={};if(e){let n=e.indexOf(`#`);n>=0&&(t.hash=e.substring(n),e=e.substring(0,n));let r=e.indexOf(`?`);r>=0&&(t.search=e.substring(r),e=e.substring(0,r)),e&&(t.pathname=e)}return t}function j(e,t,n,r={}){let{window:i=document.defaultView,v5Compat:a=!1}=r,o=i.history,s=`POP`,c=null,l=u();l??(l=0,o.replaceState({...o.state,idx:l},``));function u(){return(o.state||{idx:null}).idx}function d(){s=`POP`;let e=u(),t=e==null?null:e-l;l=e,c&&c({action:s,location:h.location,delta:t})}function f(e,t){s=`PUSH`;let r=te(e)?e:ie(h.location,e,t);n&&n(r,e),l=u()+1;let d=O(r,l),f=h.createHref(r.mask||r);try{o.pushState(d,``,f)}catch(e){if(e instanceof DOMException&&e.name===`DataCloneError`)throw e;i.location.assign(f)}a&&c&&c({action:s,location:h.location,delta:1})}function p(e,t){s=`REPLACE`;let r=te(e)?e:ie(h.location,e,t);n&&n(r,e),l=u();let i=O(r,l),d=h.createHref(r.mask||r);o.replaceState(i,``,d),a&&c&&c({action:s,location:h.location,delta:0})}function m(e){return ae(i,e)}let h={get action(){return s},get location(){return e(i,o)},listen(e){if(c)throw Error(`A history only accepts one active listener`);return i.addEventListener(ee,d),c=e,()=>{i.removeEventListener(ee,d),c=null}},createHref(e){return t(i,e)},createURL:m,encodeLocation(e){let t=m(e);return{pathname:t.pathname,search:t.search,hash:t.hash}},push:f,replace:p,go(e){return o.go(e)}};return h}function ae(e,t,n=!1){let r=`http://localhost`;e&&(r=e.location.origin===`null`?e.location.href:e.location.origin),E(r,`No window.location.(origin|href) available to create URL`);let i=typeof t==`string`?t:k(t);return i=i.replace(/ $/,`%20`),!n&&w.test(i)&&(i=r+i),new URL(i,r)}function oe(e,t,n=`/`){return M(e,t,n,!1)}function M(e,t,n,r,i){let a=Se((typeof t==`string`?A(t):t).pathname||`/`,n);if(a==null)return null;let o=i??se(e),s=null,c=xe(a);for(let e=0;s==null&&e<o.length;++e)s=_e(o[e],c,r);return s}function se(e){let t=N(e);return ce(t),t}function N(e,t=[],n=[],r=``,i=!1){let a=(e,a,o=i,s)=>{let c={relativePath:s===void 0?e.path||``:s,caseSensitive:e.caseSensitive===!0,childrenIndex:a,route:e};if(c.relativePath.startsWith(`/`)){if(!c.relativePath.startsWith(r)&&o)return;E(c.relativePath.startsWith(r),`Absolute route path "${c.relativePath}" nested under path "${r}" is not valid. An absolute child route path must start with the combined path of all its parent routes.`),c.relativePath=c.relativePath.slice(r.length)}let l=Ae([r,c.relativePath]),u=n.concat(c);e.children&&e.children.length>0&&(E(e.index!==!0,`Index routes must not have child routes. Please remove all child routes from route path "${l}".`),N(e.children,t,u,l,o)),!(e.path==null&&!e.index)&&t.push({path:l,score:he(l,e.index),routesMeta:u.map((e,t)=>{let[n,r]=be(e.relativePath,e.caseSensitive,t===u.length-1);return{...e,matcher:n,compiledParams:r}})})};return e.forEach((e,t)=>{if(e.path===``||!e.path?.includes(`?`))a(e,t);else for(let n of P(e.path))a(e,t,!0,n)}),t}function P(e){let t=e.split(`/`);if(t.length===0)return[];let[n,...r]=t,i=n.endsWith(`?`),a=n.replace(/\?$/,``);if(r.length===0)return i?[a,``]:[a];let o=P(r.join(`/`)),s=[];return s.push(...o.map(e=>e===``?a:[a,e].join(`/`))),i&&s.push(...o),s.map(t=>e.startsWith(`/`)&&t===``?`/`:t)}function ce(e){e.sort((e,t)=>e.score===t.score?ge(e.routesMeta.map(e=>e.childrenIndex),t.routesMeta.map(e=>e.childrenIndex)):t.score-e.score)}var le=/^:[\w-]+$/,F=3,ue=2,de=1,fe=10,pe=-2,me=e=>e===`*`;function he(e,t){let n=e.split(`/`),r=n.length;return n.some(me)&&(r+=pe),t&&(r+=ue),n.filter(e=>!me(e)).reduce((e,t)=>e+(le.test(t)?F:t===``?de:fe),r)}function ge(e,t){return e.length===t.length&&e.slice(0,-1).every((e,n)=>e===t[n])?e[e.length-1]-t[t.length-1]:0}function _e(e,t,n=!1){let{routesMeta:r}=e,i={},a=`/`,o=[];for(let e=0;e<r.length;++e){let s=r[e],c=e===r.length-1,l=a===`/`?t:t.slice(a.length)||`/`,u={path:s.relativePath,caseSensitive:s.caseSensitive,end:c},d=s.matcher&&s.compiledParams?ye(u,l,s.matcher,s.compiledParams):ve(u,l),f=s.route;if(!d&&c&&n&&!r[r.length-1].route.index&&(d=ve({path:s.relativePath,caseSensitive:s.caseSensitive,end:!1},l)),!d)return null;Object.assign(i,d.params),o.push({params:i,pathname:Ae([a,d.pathname]),pathnameBase:Me(Ae([a,d.pathnameBase])),route:f}),d.pathnameBase!==`/`&&(a=Ae([a,d.pathnameBase]))}return o}function ve(e,t){typeof e==`string`&&(e={path:e,caseSensitive:!1,end:!0});let[n,r]=be(e.path,e.caseSensitive,e.end);return ye(e,t,n,r)}function ye(e,t,n,r){let i=t.match(n);if(!i)return null;let a=i[0],o=je(a,1),s=i.slice(1);return{params:r.reduce((e,{paramName:t,isOptional:n},r)=>{if(t===`*`){let e=s[r]||``;o=je(a.slice(0,a.length-e.length),1)}let i=s[r];return e[t]=n&&!i?void 0:(i||``).replace(/%2F/g,`/`),e},{}),pathname:a,pathnameBase:o,pattern:e}}function be(e,t=!1,n=!0){D(e===`*`||!e.endsWith(`*`)||e.endsWith(`/*`),`Route path "${e}" will be treated as if it were "${e.replace(/\*$/,`/*`)}" because the \`*\` character must always follow a \`/\` in the pattern. To get rid of this warning, please change the route path to "${e.replace(/\*$/,`/*`)}".`);let r=[],i=`^`+e.replace(/\/*\*?$/,``).replace(/^\/*/,`/`).replace(/[\\.*+^${}|()[\]]/g,`\\$&`).replace(/\/:([\w-]+)(\?)?/g,(e,t,n,i,a)=>{if(r.push({paramName:t,isOptional:n!=null}),n){let t=a.charAt(i+e.length);return t&&t!==`/`?`/([^\\/]*)`:`(?:/([^\\/]*))?`}return`/([^\\/]+)`}).replace(/\/([\w-]+)\?(\/|$)/g,`(/$1)?$2`);return e.endsWith(`*`)?(r.push({paramName:`*`}),i+=e===`*`||e===`/*`?`(.*)$`:`(?:\\/(.+)|\\/*)$`):n?i+=`\\/*$`:e!==``&&e!==`/`&&(i+=`(?:(?=\\/|$))`),[new RegExp(i,t?void 0:`i`),r]}function xe(e){try{return e.split(`/`).map(e=>decodeURIComponent(e).replace(/\//g,`%2F`)).join(`/`)}catch(t){return D(!1,`The URL path "${e}" could not be decoded because it is a malformed URL segment. This is probably due to a bad percent encoding (${t}).`),e}}function Se(e,t){if(t===`/`)return e;if(!e.toLowerCase().startsWith(t.toLowerCase()))return null;let n=t.endsWith(`/`)?t.length-1:t.length,r=e.charAt(n);return r&&r!==`/`?null:e.slice(n)||`/`}function Ce(e,t=`/`){let{pathname:n,search:r=``,hash:i=``}=typeof e==`string`?A(e):e,a;return n?(n=ke(n),a=n.startsWith(`/`)||n.startsWith(`\\`)?we(n.substring(1),`/`):we(n,t)):a=t,{pathname:a,search:Ne(r),hash:Pe(i)}}function we(e,t){let n=je(t).split(`/`);return e.split(`/`).forEach(e=>{e===`..`?n.length>1&&n.pop():e!==`.`&&n.push(e)}),n.length>1?n.join(`/`):`/`}function Te(e,t,n,r){return`Cannot include a '${e}' character in a manually specified \`to.${t}\` field [${JSON.stringify(r)}].  Please separate it out to the \`to.${n}\` field. Alternatively you may provide the full path as a string in <Link to="..."> and the router will parse it for you.`}function Ee(e){return e.filter((e,t)=>t===0||e.route.path&&e.route.path.length>0)}function De(e){let t=Ee(e);return t.map((e,n)=>n===t.length-1?e.pathname:e.pathnameBase)}function Oe(e,t,n,r=!1){let i;typeof e==`string`?i=A(e):(i={...e},E(!i.pathname||!i.pathname.includes(`?`),Te(`?`,`pathname`,`search`,i)),E(!i.pathname||!i.pathname.includes(`#`),Te(`#`,`pathname`,`hash`,i)),E(!i.search||!i.search.includes(`#`),Te(`#`,`search`,`hash`,i)));let a=e===``||i.pathname===``,o=a?`/`:i.pathname,s;if(o==null)s=n;else{let e=t.length-1;if(!r&&o.startsWith(`..`)){let t=o.split(`/`);for(;t[0]===`..`;)t.shift(),--e;i.pathname=t.join(`/`)}s=e>=0?t[e]:`/`}let c=Ce(i,s),l=o&&o!==`/`&&o.endsWith(`/`),u=(a||o===`.`)&&n.endsWith(`/`);return!c.pathname.endsWith(`/`)&&(l||u)&&(c.pathname+=`/`),c}var ke=e=>e.replace(/[\\/]{2,}/g,`/`),Ae=e=>ke(e.join(`/`));function je(e,t=0){let n=e.length;for(;n>t&&e.charCodeAt(n-1)===47;)n--;return n===e.length?e:e.slice(0,n)}var Me=e=>je(e).replace(/^\/*/,`/`),Ne=e=>!e||e===`?`?``:e.startsWith(`?`)?e:`?`+e,Pe=e=>!e||e===`#`?``:e.startsWith(`#`)?e:`#`+e,Fe=class{constructor(e,t,n,r=!1){this.status=e,this.statusText=t||``,this.internal=r,n instanceof Error?(this.data=n.toString(),this.error=n):this.data=n}};function Ie(e){return e!=null&&typeof e.status==`number`&&typeof e.statusText==`string`&&typeof e.internal==`boolean`&&`data`in e}function Le(e){return Ae(e.map(e=>e.route.path).filter(Boolean))||`/`}var Re=typeof window<`u`&&window.document!==void 0&&window.document.createElement!==void 0;function ze(e,t){let n=e;if(typeof n!=`string`||!C.test(n))return{absoluteURL:void 0,isExternal:!1,to:n};let r=n,i=!1;if(Re)try{let e=new URL(window.location.href),r=w.test(n)?new URL(T(n,e.protocol)):new URL(n),a=Se(r.pathname,t);r.origin===e.origin&&a!=null?n=a+r.search+r.hash:i=!0}catch{D(!1,`<Link to="${n}"> contains an invalid URL which will probably break when clicked - please update to a valid URL path.`)}return{absoluteURL:r,isExternal:i,to:n}}Object.getOwnPropertyNames(Object.prototype).sort().join(`\0`);var Be=new URL(`http://localhost`);function Ve(e){if(e.createURL)return e.createURL(`/`);try{return new URL(e.createHref(`/`),Be)}catch{return Be}}function He(e,t){return e.origin===t.origin&&(e.origin!==`null`||e.protocol===t.protocol&&e.host===t.host)}function Ue(e,t){if(e.startsWith(`//`))return!0;let n=t.protocol.toLowerCase();return e.toLowerCase().startsWith(n)?t.host===``||e.slice(n.length).startsWith(`//`):!1}function We(e,t,n,r){let i=null;try{i=e==null?null:new URL(e,n)}catch{}let a=new URL(t,n),o=i!=null&&!He(i,n),s=!He(a,n);if(r===`reject`){if(o||s)throw Error(`External navigation is not allowed`)}else if(s&&(i==null||!Ue(e,i)||!He(i,a)))throw Error(`External navigation is not allowed`)}var Ge=[`POST`,`PUT`,`PATCH`,`DELETE`];new Set(Ge);var Ke=[`GET`,...Ge];new Set(Ke);var qe=[`about:`,`blob:`,`chrome:`,`chrome-untrusted:`,`content:`,`data:`,`devtools:`,`file:`,`filesystem:`,`javascript:`];function Je(e){try{return qe.includes(new URL(e).protocol)}catch{return!1}}var Ye=_.createContext(null);Ye.displayName=`DataRouter`;var Xe=_.createContext(null);Xe.displayName=`DataRouterState`;var Ze=_.createContext(!1);function Qe(){return _.useContext(Ze)}var $e=_.createContext({isTransitioning:!1});$e.displayName=`ViewTransition`;var et=_.createContext(new Map);et.displayName=`Fetchers`;var tt=_.createContext(null);tt.displayName=`Await`;var nt=_.createContext(null);nt.displayName=`Navigation`;var rt=_.createContext(null);rt.displayName=`Location`;var it=_.createContext({outlet:null,matches:[],isDataRoute:!1});it.displayName=`Route`;var at=_.createContext(null);at.displayName=`RouteError`;var ot=`REACT_ROUTER_ERROR`,st=`REDIRECT`,ct=`ROUTE_ERROR_RESPONSE`;function lt(e){if(e.startsWith(`${ot}:${st}:{`))try{let t=JSON.parse(e.slice(28));if(typeof t==`object`&&t&&typeof t.status==`number`&&typeof t.statusText==`string`&&typeof t.location==`string`&&typeof t.reloadDocument==`boolean`&&typeof t.replace==`boolean`)return t}catch{}}function ut(e){if(e.startsWith(`${ot}:${ct}:{`))try{let t=JSON.parse(e.slice(40));if(typeof t==`object`&&t&&typeof t.status==`number`&&typeof t.statusText==`string`)return new Fe(t.status,t.statusText,t.data)}catch{}}function dt(e,{relative:t}={}){E(ft(),`useHref() may be used only in the context of a <Router> component.`);let{basename:n,navigator:r}=_.useContext(nt),{hash:i,pathname:a,search:o}=vt(e,{relative:t}),s=a;return n!==`/`&&(s=a===`/`?n:Ae([n,a])),r.createHref({pathname:s,search:o,hash:i})}function ft(){return _.useContext(rt)!=null}function pt(){return E(ft(),`useLocation() may be used only in the context of a <Router> component.`),_.useContext(rt).location}var mt=`You should call navigate() in a React.useEffect(), not when your component is first rendered.`;function ht(e){_.useContext(nt).static||_.useLayoutEffect(e)}function gt(){let{isDataRoute:e}=_.useContext(it);return e?Pt():_t()}function _t(){E(ft(),`useNavigate() may be used only in the context of a <Router> component.`);let e=_.useContext(Ye),{basename:t,navigator:n}=_.useContext(nt),{matches:r}=_.useContext(it),{pathname:i}=pt(),a=JSON.stringify(De(r)),o=_.useRef(!1);return ht(()=>{o.current=!0}),_.useCallback((r,s={})=>{if(D(o.current,mt),!o.current)return;if(typeof r==`number`){n.go(r);return}let c=Oe(r,JSON.parse(a),i,s.relative===`path`);e==null&&t!==`/`&&(c.pathname=c.pathname===`/`?t:Ae([t,c.pathname])),We(typeof r==`string`?r:k(r),n.createHref(c),Ve(n),`reject`),(s.replace?n.replace:n.push)(c,s.state,s)},[t,n,a,i,e])}_.createContext(null);function vt(e,{relative:t}={}){let{matches:n}=_.useContext(it),{pathname:r}=pt(),i=JSON.stringify(De(n));return _.useMemo(()=>Oe(e,JSON.parse(i),r,t===`path`),[e,i,r,t])}function yt(e,t){return I(e,t)}function I(e,t,n){E(ft(),`useRoutes() may be used only in the context of a <Router> component.`);let{navigator:r}=_.useContext(nt),{matches:i}=_.useContext(it),a=i[i.length-1],o=a?a.params:{},s=a?a.pathname:`/`,c=a?a.pathnameBase:`/`,l=a&&a.route;{let e=l&&l.path||``;It(s,!l||e.endsWith(`*`)||e.endsWith(`*?`),`You rendered descendant <Routes> (or called \`useRoutes()\`) at "${s}" (under <Route path="${e}">) but the parent route path has no trailing "*". This means if you navigate deeper, the parent won't match anymore and therefore the child routes will never render.

Please change the parent <Route path="${e}"> to <Route path="${e===`/`?`*`:`${e}/*`}">.`)}let u=pt(),d;if(t){let e=typeof t==`string`?A(t):t;E(c===`/`||e.pathname?.startsWith(c),`When overriding the location using \`<Routes location>\` or \`useRoutes(routes, location)\`, the location pathname must begin with the portion of the URL pathname that was matched by all parent routes. The current pathname base is "${c}" but pathname "${e.pathname}" was given in the \`location\` prop.`),d=e}else d=u;let f=d.pathname||`/`,p=f;if(c!==`/`){let e=c.replace(/^\//,``).split(`/`);p=`/`+f.replace(/^\//,``).split(`/`).slice(e.length).join(`/`)}let m=n&&n.state.matches.length?n.state.matches.map(e=>Object.assign(e,{route:n.manifest[e.route.id]||e.route})):oe(e,{pathname:p});D(l||m!=null,`No routes matched location "${d.pathname}${d.search}${d.hash}" `),D(m==null||m[m.length-1].route.element!==void 0||m[m.length-1].route.Component!==void 0||m[m.length-1].route.lazy!==void 0,`Matched leaf route at location "${d.pathname}${d.search}${d.hash}" does not have an element or Component. This means it will render an <Outlet /> with a null value by default resulting in an "empty" page.`);let h=Et(m&&m.map(e=>Object.assign({},e,{params:Object.assign({},o,e.params),pathname:Ae([c,r.encodeLocation?r.encodeLocation(e.pathname.replace(/%/g,`%25`).replace(/\?/g,`%3F`).replace(/#/g,`%23`)).pathname:e.pathname]),pathnameBase:e.pathnameBase===`/`?c:Ae([c,r.encodeLocation?r.encodeLocation(e.pathnameBase.replace(/%/g,`%25`).replace(/\?/g,`%3F`).replace(/#/g,`%23`)).pathname:e.pathnameBase])})),i,n);return t&&h?_.createElement(rt.Provider,{value:{location:{pathname:`/`,search:``,hash:``,state:null,key:`default`,mask:void 0,...d},navigationType:`POP`}},h):h}function bt(){let e=Nt(),t=Ie(e)?`${e.status} ${e.statusText}`:e instanceof Error?e.message:JSON.stringify(e),n=e instanceof Error?e.stack:null,r=`rgba(200,200,200, 0.5)`,i={padding:`0.5rem`,backgroundColor:r},a={padding:`2px 4px`,backgroundColor:r},o=null;return console.error(`Error handled by React Router default ErrorBoundary:`,e),o=_.createElement(_.Fragment,null,_.createElement(`p`,null,`💿 Hey developer 👋`),_.createElement(`p`,null,`You can provide a way better UX than this when your app throws errors by providing your own `,_.createElement(`code`,{style:a},`ErrorBoundary`),` or`,` `,_.createElement(`code`,{style:a},`errorElement`),` prop on your route.`)),_.createElement(_.Fragment,null,_.createElement(`h2`,null,`Unexpected Application Error!`),_.createElement(`h3`,{style:{fontStyle:`italic`}},t),n?_.createElement(`pre`,{style:i},n):null,o)}var xt=_.createElement(bt,null),St=class extends _.Component{constructor(e){super(e),this.state={location:e.location,revalidation:e.revalidation,error:e.error}}static getDerivedStateFromError(e){return{error:e}}static getDerivedStateFromProps(e,t){return t.location!==e.location||t.revalidation!==`idle`&&e.revalidation===`idle`?{error:e.error,location:e.location,revalidation:e.revalidation}:{error:e.error===void 0?t.error:e.error,location:t.location,revalidation:e.revalidation||t.revalidation}}componentDidCatch(e,t){this.props.onError?this.props.onError(e,t):console.error(`React Router caught the following error during render`,e)}render(){let e=this.state.error;if(this.context&&typeof e==`object`&&e&&`digest`in e&&typeof e.digest==`string`){let t=ut(e.digest);t&&(e=t)}let t=e===void 0?this.props.children:_.createElement(it.Provider,{value:this.props.routeContext},_.createElement(at.Provider,{value:e,children:this.props.component}));return this.context?_.createElement(wt,{error:e},t):t}};St.contextType=Ze;var Ct=new WeakMap;function wt({children:e,error:t}){let{basename:n,navigator:r}=_.useContext(nt);if(typeof t==`object`&&t&&`digest`in t&&typeof t.digest==`string`){let e=lt(t.digest);if(e){let i=Ct.get(t);if(i)throw i;let a=ze(e.location,n),o=a.absoluteURL||a.to;if(We(e.location,o,Ve(r),`allow-explicit`),Je(o))throw Error(`Invalid redirect location`);if(Re&&!Ct.get(t))if(a.isExternal||e.reloadDocument)window.location.href=o;else{let n=Promise.resolve().then(()=>window.__reactRouterDataRouter.navigate(a.to,{replace:e.replace}));throw Ct.set(t,n),n}return _.createElement(`meta`,{httpEquiv:`refresh`,content:`0;url=${o}`})}}return e}function Tt({routeContext:e,match:t,children:n}){let r=_.useContext(Ye);return r&&r.static&&r.staticContext&&(t.route.errorElement||t.route.ErrorBoundary)&&(r.staticContext._deepestRenderedBoundaryId=t.route.id),_.createElement(it.Provider,{value:e},n)}function Et(e,t=[],n){let r=n?.state;if(e==null){if(!r)return null;if(r.errors)e=r.matches;else if(t.length===0&&!r.initialized&&r.matches.length>0)e=r.matches;else return null}let i=e,a=r?.errors;if(a!=null){let e=i.findIndex(e=>e.route.id&&a?.[e.route.id]!==void 0);E(e>=0,`Could not find a matching route for errors on route IDs: ${Object.keys(a).join(`,`)}`),i=i.slice(0,Math.min(i.length,e+1))}let o=!1,s=-1;if(n&&r){o=r.renderFallback;for(let e=0;e<i.length;e++){let t=i[e];if((t.route.HydrateFallback||t.route.hydrateFallbackElement)&&(s=e),t.route.id){let{loaderData:e,errors:a}=r,c=t.route.loader&&!e.hasOwnProperty(t.route.id)&&(!a||a[t.route.id]===void 0);if(t.route.lazy||c){n.isStatic&&(o=!0),i=s>=0?i.slice(0,s+1):[i[0]];break}}}}let c=n?.onError,l=r&&c?(e,t)=>{c(e,{location:r.location,params:r.matches?.[0]?.params??{},pattern:Le(r.matches),errorInfo:t})}:void 0;return i.reduceRight((e,n,c)=>{let u,d=!1,f=null,p=null;r&&(u=a&&n.route.id?a[n.route.id]:void 0,f=n.route.errorElement||xt,o&&(s<0&&c===0?(It(`route-fallback`,!1,"No `HydrateFallback` element provided to render during initial hydration"),d=!0,p=null):s===c&&(d=!0,p=n.route.hydrateFallbackElement||null)));let m=t.concat(i.slice(0,c+1)),h=()=>{let t;return t=u?f:d?p:n.route.Component?_.createElement(n.route.Component,null):n.route.element?n.route.element:e,_.createElement(Tt,{match:n,routeContext:{outlet:e,matches:m,isDataRoute:r!=null},children:t})};return r&&(n.route.ErrorBoundary||n.route.errorElement||c===0)?_.createElement(St,{location:r.location,revalidation:r.revalidation,component:f,error:u,children:h(),routeContext:{outlet:null,matches:m,isDataRoute:!0},onError:l}):h()},null)}function Dt(e){return`${e} must be used within a data router.  See https://reactrouter.com/en/main/routers/picking-a-router.`}function Ot(e){let t=_.useContext(Ye);return E(t,Dt(e)),t}function kt(e){let t=_.useContext(Xe);return E(t,Dt(e)),t}function At(e){let t=_.useContext(it);return E(t,Dt(e)),t}function jt(e){let t=At(e),n=t.matches[t.matches.length-1];return E(n.route.id,`${e} can only be used on routes that contain a unique "id"`),n.route.id}function Mt(){return jt(`useRouteId`)}function Nt(){let e=_.useContext(at),t=kt(`useRouteError`),n=jt(`useRouteError`);return e===void 0?t.errors?.[n]:e}function Pt(){let{router:e}=Ot(`useNavigate`),t=jt(`useNavigate`),n=_.useRef(!1);return ht(()=>{n.current=!0}),_.useCallback(async(r,i={})=>{D(n.current,mt),n.current&&(typeof r==`number`?await e.navigate(r):await e.navigate(r,{fromRouteId:t,...i}))},[e,t])}var Ft={};function It(e,t,n){!t&&!Ft[e]&&(Ft[e]=!0,D(!1,n))}_.memo(Lt);function Lt({routes:e,manifest:t,future:n,state:r,isStatic:i,onError:a}){return I(e,void 0,{manifest:t,state:r,isStatic:i,onError:a,future:n})}function Rt(e){E(!1,`A <Route> is only ever to be used as the child of <Routes> element, never rendered directly. Please wrap your <Route> in a <Routes>.`)}function zt({basename:e=`/`,children:t=null,location:n,navigationType:r=`POP`,navigator:i,static:a=!1,useTransitions:o}){E(!ft(),`You cannot render a <Router> inside another <Router>. You should never have more than one in your app.`);let s=e.replace(/^\/*/,`/`),c=_.useMemo(()=>({basename:s,navigator:i,static:a,useTransitions:o,future:{}}),[s,i,a,o]);typeof n==`string`&&(n=A(n));let{pathname:l=`/`,search:u=``,hash:d=``,state:f=null,key:p=`default`,mask:m}=n,h=_.useMemo(()=>{let e=Se(l,s);return e==null?null:{location:{pathname:e,search:u,hash:d,state:f,key:p,mask:m},navigationType:r}},[s,l,u,d,f,p,r,m]);return D(h!=null,`<Router basename="${s}"> is not able to match the URL "${l}${u}${d}" because it does not start with the basename, so the <Router> won't render anything.`),h==null?null:_.createElement(nt.Provider,{value:c},_.createElement(rt.Provider,{children:t,value:h}))}function Bt({children:e,location:t}){return yt(Vt(e),t)}_.Component;function Vt(e,t=[]){let n=[];return _.Children.forEach(e,(e,r)=>{if(!_.isValidElement(e))return;let i=[...t,r];if(e.type===_.Fragment){n.push.apply(n,Vt(e.props.children,i));return}E(e.type===Rt,`[${typeof e.type==`string`?e.type:e.type.name}] is not a <Route> component. All component children of <Routes> must be a <Route> or <React.Fragment>`),E(!e.props.index||!e.props.children,`An index route cannot have child routes.`);let a={id:e.props.id||i.join(`-`),caseSensitive:e.props.caseSensitive,element:e.props.element,Component:e.props.Component,index:e.props.index,path:e.props.path,middleware:e.props.middleware,loader:e.props.loader,action:e.props.action,hydrateFallbackElement:e.props.hydrateFallbackElement,HydrateFallback:e.props.HydrateFallback,errorElement:e.props.errorElement,ErrorBoundary:e.props.ErrorBoundary,hasErrorBoundary:e.props.hasErrorBoundary===!0||e.props.ErrorBoundary!=null||e.props.errorElement!=null,shouldRevalidate:e.props.shouldRevalidate,handle:e.props.handle,lazy:e.props.lazy};e.props.children&&(a.children=Vt(e.props.children,i)),n.push(a)}),n}var Ht=`get`,Ut=`application/x-www-form-urlencoded`;function Wt(e){return typeof HTMLElement<`u`&&e instanceof HTMLElement}function L(e){return Wt(e)&&e.tagName.toLowerCase()===`button`}function Gt(e){return Wt(e)&&e.tagName.toLowerCase()===`form`}function Kt(e){return Wt(e)&&e.tagName.toLowerCase()===`input`}function qt(e){return!!(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)}function Jt(e,t){return e.button===0&&(!t||t===`_self`)&&!qt(e)}var Yt=null;function Xt(){if(Yt===null)try{new FormData(document.createElement(`form`),0),Yt=!1}catch{Yt=!0}return Yt}var Zt=new Set([`application/x-www-form-urlencoded`,`multipart/form-data`,`text/plain`]);function Qt(e){return e!=null&&!Zt.has(e)?(D(!1,`"${e}" is not a valid \`encType\` for \`<Form>\`/\`<fetcher.Form>\` and will default to "${Ut}"`),null):e}function $t(e,t){let n,r,i,a,o;if(Gt(e)){let o=e.getAttribute(`action`);r=o?Se(o,t):null,n=e.getAttribute(`method`)||Ht,i=Qt(e.getAttribute(`enctype`))||Ut,a=new FormData(e)}else if(L(e)||Kt(e)&&(e.type===`submit`||e.type===`image`)){let o=e.form;if(o==null)throw Error(`Cannot submit a <button> or <input type="submit"> without a <form>`);let s=e.getAttribute(`formaction`)||o.getAttribute(`action`);if(r=s?Se(s,t):null,n=e.getAttribute(`formmethod`)||o.getAttribute(`method`)||Ht,i=Qt(e.getAttribute(`formenctype`))||Qt(o.getAttribute(`enctype`))||Ut,a=new FormData(o,e),!Xt()){let{name:t,type:n,value:r}=e;if(n===`image`){let e=t?`${t}.`:``;a.append(`${e}x`,`0`),a.append(`${e}y`,`0`)}else t&&a.append(t,r)}}else if(Wt(e))throw Error(`Cannot submit element that is not <form>, <button>, or <input type="submit|image">`);else n=Ht,r=null,i=Ut,o=e;return a&&i===`text/plain`&&(o=a,a=void 0),{action:r,method:n.toLowerCase(),encType:i,formData:a,body:o}}Object.getOwnPropertyNames(Object.prototype).sort().join(`\0`);function en(e,t){if(e===!1||e==null)throw Error(t)}function tn(e,t,n,r){let i=typeof e==`string`?new URL(e,typeof window>`u`?`server://singlefetch/`:window.location.origin):e;return i.pathname=n?i.pathname.endsWith(`/`)?`${i.pathname}_.${r}`:`${i.pathname}.${r}`:i.pathname===`/`?`_root.${r}`:t&&Se(i.pathname,t)===`/`?`${je(t)}/_root.${r}`:`${je(i.pathname)}.${r}`,i}async function nn(e,t){if(e.id in t)return t[e.id];try{let n=await S(()=>import(e.module),[]);return t[e.id]=n,n}catch(t){return console.error(`Error loading route module \`${e.module}\`, reloading page...`),console.error(t),window.__reactRouterContext&&window.__reactRouterContext.isSpaMode,window.location.reload(),new Promise(()=>{})}}function rn(e){return e!=null&&typeof e.page==`string`}function an(e){return e==null?!1:e.href==null?e.rel===`preload`&&typeof e.imageSrcSet==`string`&&typeof e.imageSizes==`string`:typeof e.rel==`string`&&typeof e.href==`string`}async function on(e,t,n){return dn((await Promise.all(e.map(async e=>{let r=t.routes[e.route.id];if(r){let e=await nn(r,n);return e.links?e.links():[]}return[]}))).flat(1).filter(an).filter(e=>e.rel===`stylesheet`||e.rel===`preload`).map(e=>e.rel===`stylesheet`?{...e,rel:`prefetch`,as:`style`}:{...e,rel:`prefetch`}))}function sn(e,t,n,r,i,a){let o=(e,t)=>!n[t]||e.route.id!==n[t].route.id,s=(e,t)=>n[t].pathname!==e.pathname||n[t].route.path?.endsWith(`*`)&&n[t].params[`*`]!==e.params[`*`];return a===`assets`?t.filter((e,t)=>o(e,t)||s(e,t)):a===`data`?t.filter((t,a)=>{let c=r.routes[t.route.id];if(!c||!c.hasLoader)return!1;if(o(t,a)||s(t,a))return!0;if(t.route.shouldRevalidate){let r=t.route.shouldRevalidate({currentUrl:new URL(i.pathname+i.search+i.hash,window.origin),currentParams:n[0]?.params||{},nextUrl:new URL(e,window.origin),nextParams:t.params,defaultShouldRevalidate:!0});if(typeof r==`boolean`)return r}return!0}):[]}function cn(e,t,{includeHydrateFallback:n}={}){return ln(e.map(e=>{let r=t.routes[e.route.id];if(!r)return[];let i=[r.module];return r.clientActionModule&&(i=i.concat(r.clientActionModule)),r.clientLoaderModule&&(i=i.concat(r.clientLoaderModule)),n&&r.hydrateFallbackModule&&(i=i.concat(r.hydrateFallbackModule)),r.imports&&(i=i.concat(r.imports)),i}).flat(1))}function ln(e){return[...new Set(e)]}function un(e){let t={},n=Object.keys(e).sort();for(let r of n)t[r]=e[r];return t}function dn(e,t){let n=new Set,r=new Set(t);return e.reduce((e,i)=>{if(t&&!rn(i)&&i.as===`script`&&i.href&&r.has(i.href))return e;let a=JSON.stringify(un(i));return n.has(a)||(n.add(a),e.push({key:a,link:i})),e},[])}function fn(){let e=_.useContext(Ye);return en(e,`You must render this element inside a <DataRouterContext.Provider> element`),e}function pn(){let e=_.useContext(Xe);return en(e,`You must render this element inside a <DataRouterStateContext.Provider> element`),e}var mn=_.createContext(void 0);mn.displayName=`FrameworkContext`;function hn(){let e=_.useContext(mn);return en(e,`You must render this element inside a <HydratedRouter> element`),e}function gn(e,t){let n=_.useContext(mn),[r,i]=_.useState(!1),[a,o]=_.useState(!1),{onFocus:s,onBlur:c,onMouseEnter:l,onMouseLeave:u,onTouchStart:d}=t,f=_.useRef(null);_.useEffect(()=>{if(e===`render`&&o(!0),e===`viewport`){let e=new IntersectionObserver(e=>{e.forEach(e=>{o(e.isIntersecting)})},{threshold:.5});return f.current&&e.observe(f.current),()=>{e.disconnect()}}},[e]),_.useEffect(()=>{if(r){let e=setTimeout(()=>{o(!0)},100);return()=>{clearTimeout(e)}}},[r]);let p=()=>{i(!0)},m=()=>{i(!1),o(!1)};return n?e===`intent`?[a,f,{onFocus:_n(s,p),onBlur:_n(c,m),onMouseEnter:_n(l,p),onMouseLeave:_n(u,m),onTouchStart:_n(d,p)}]:[a,f,{}]:[!1,f,{}]}function _n(e,t){return n=>{e&&e(n),n.defaultPrevented||t(n)}}function vn({page:e,...t}){let n=Qe(),{nonce:r}=hn(),{router:i}=fn(),a=_.useMemo(()=>oe(i.routes,e,i.basename),[i.routes,e,i.basename]);return a?(t.nonce==null&&r&&(t={...t,nonce:r}),n?_.createElement(bn,{page:e,matches:a,...t}):_.createElement(xn,{page:e,matches:a,...t})):null}function yn(e){let{manifest:t,routeModules:n}=hn(),[r,i]=_.useState([]);return _.useEffect(()=>{let r=!1;return on(e,t,n).then(e=>{r||i(e)}),()=>{r=!0}},[e,t,n]),r}function bn({page:e,matches:t,...n}){let r=pt(),{future:i}=hn(),{basename:a}=fn(),o=_.useMemo(()=>{if(e===r.pathname+r.search+r.hash)return[];let n=tn(e,a,i.v8_trailingSlashAwareDataRequests,`rsc`),o=!1,s=[];for(let e of t)typeof e.route.shouldRevalidate==`function`?o=!0:s.push(e.route.id);return o&&s.length>0&&n.searchParams.set(`_routes`,s.join(`,`)),[n.pathname+n.search]},[a,i.v8_trailingSlashAwareDataRequests,e,r,t]);return _.createElement(_.Fragment,null,o.map(e=>_.createElement(`link`,{key:e,rel:`prefetch`,as:`fetch`,href:e,...n})))}function xn({page:e,matches:t,...n}){let r=pt(),{future:i,manifest:a,routeModules:o}=hn(),{basename:s}=fn(),{loaderData:c,matches:l}=pn(),u=_.useMemo(()=>sn(e,t,l,a,r,`data`),[e,t,l,a,r]),d=_.useMemo(()=>sn(e,t,l,a,r,`assets`),[e,t,l,a,r]),f=_.useMemo(()=>{if(e===r.pathname+r.search+r.hash)return[];let n=new Set,l=!1;if(t.forEach(e=>{let t=a.routes[e.route.id];!t||!t.hasLoader||(!u.some(t=>t.route.id===e.route.id)&&e.route.id in c&&o[e.route.id]?.shouldRevalidate||t.hasClientLoader?l=!0:n.add(e.route.id))}),n.size===0)return[];let d=tn(e,s,i.v8_trailingSlashAwareDataRequests,`data`);return l&&n.size>0&&d.searchParams.set(`_routes`,t.filter(e=>n.has(e.route.id)).map(e=>e.route.id).join(`,`)),[d.pathname+d.search]},[s,i.v8_trailingSlashAwareDataRequests,c,r,a,u,t,e,o]),p=_.useMemo(()=>cn(d,a),[d,a]),m=yn(d);return _.createElement(_.Fragment,null,f.map(e=>_.createElement(`link`,{key:e,rel:`prefetch`,as:`fetch`,href:e,...n})),p.map(e=>_.createElement(`link`,{key:e,rel:`modulepreload`,href:e,...n})),m.map(({key:e,link:t})=>_.createElement(`link`,{key:e,nonce:n.nonce,...t,crossOrigin:t.crossOrigin??n.crossOrigin})))}function Sn(...e){return t=>{e.forEach(e=>{typeof e==`function`?e(t):e!=null&&(e.current=t)})}}_.Component;var Cn=typeof window<`u`&&window.document!==void 0&&window.document.createElement!==void 0;try{Cn&&(window.__reactRouterVersion=`7.18.4`)}catch{}function wn({basename:e,children:t,useTransitions:n,window:r}){let i=_.useRef();i.current??=ne({window:r,v5Compat:!0});let a=i.current,[o,s]=_.useState({action:a.action,location:a.location}),c=_.useCallback(e=>{n===!1?s(e):_.startTransition(()=>s(e))},[n]);return _.useLayoutEffect(()=>a.listen(c),[a,c]),_.createElement(zt,{basename:e,children:t,location:o.location,navigationType:o.action,navigator:a,useTransitions:n})}var R=_.forwardRef(function({onClick:e,discover:t=`render`,prefetch:n=`none`,relative:r,reloadDocument:i,replace:a,mask:o,state:s,target:c,to:l,preventScrollReset:u,viewTransition:d,defaultShouldRevalidate:f,...p},m){let{basename:h,navigator:g,useTransitions:v}=_.useContext(nt),y=typeof l==`string`&&C.test(l),b=ze(l,h);l=b.to;let x=dt(l,{relative:r}),S=pt(),w=null;if(o){let e=Oe(o,[],S.mask?S.mask.pathname:`/`,!0);h!==`/`&&(e.pathname=e.pathname===`/`?h:Ae([h,e.pathname])),w=g.createHref(e)}let[T,ee,te]=gn(n,p),ne=kn(l,{replace:a,mask:o,state:s,target:c,preventScrollReset:u,relative:r,viewTransition:d,defaultShouldRevalidate:f,useTransitions:v});function E(t){e&&e(t),t.defaultPrevented||ne(t)}let D=!(b.isExternal||i),re=_.createElement(`a`,{...p,...te,href:(D?w:void 0)||b.absoluteURL||x,onClick:D?E:e,ref:Sn(m,ee),target:c,"data-discover":!y&&t===`render`?`true`:void 0});return T&&!y?_.createElement(_.Fragment,null,re,_.createElement(vn,{page:x})):re});R.displayName=`Link`;var Tn=_.forwardRef(function({"aria-current":e=`page`,caseSensitive:t=!1,className:n=``,end:r=!1,style:i,to:a,viewTransition:o,children:s,...c},l){let u=vt(a,{relative:c.relative}),d=pt(),f=_.useContext(Xe),{navigator:p,basename:m}=_.useContext(nt),h=f!=null&&Pn(u)&&o===!0,g=p.encodeLocation?p.encodeLocation(u).pathname:u.pathname,v=d.pathname,y=f&&f.navigation&&f.navigation.location?f.navigation.location.pathname:null;t||(v=v.toLowerCase(),y=y?y.toLowerCase():null,g=g.toLowerCase()),y&&m&&(y=Se(y,m)||y);let b=g!==`/`&&g.endsWith(`/`)?g.length-1:g.length,x=v===g||!r&&v.startsWith(g)&&v.charAt(b)===`/`,S=y!=null&&(y===g||!r&&y.startsWith(g)&&y.charAt(g.length)===`/`),C={isActive:x,isPending:S,isTransitioning:h},w=x?e:void 0,T;T=typeof n==`function`?n(C):[n,x?`active`:null,S?`pending`:null,h?`transitioning`:null].filter(Boolean).join(` `);let ee=typeof i==`function`?i(C):i;return _.createElement(R,{...c,"aria-current":w,className:T,ref:l,style:ee,to:a,viewTransition:o},typeof s==`function`?s(C):s)});Tn.displayName=`NavLink`;var En=_.forwardRef(({discover:e=`render`,fetcherKey:t,navigate:n,reloadDocument:r,replace:i,state:a,method:o=Ht,action:s,onSubmit:c,relative:l,preventScrollReset:u,viewTransition:d,defaultShouldRevalidate:f,...p},m)=>{let{useTransitions:h}=_.useContext(nt),g=Mn(),v=Nn(s,{relative:l}),y=o.toLowerCase()===`get`?`get`:`post`,b=typeof s==`string`&&C.test(s);return _.createElement(`form`,{ref:m,method:y,action:v,onSubmit:r?c:e=>{if(c&&c(e),e.defaultPrevented)return;e.preventDefault();let r=e.nativeEvent.submitter,s=r?.getAttribute(`formmethod`)||o,p=()=>g(r||e.currentTarget,{fetcherKey:t,method:s,navigate:n,replace:i,state:a,relative:l,preventScrollReset:u,viewTransition:d,defaultShouldRevalidate:f});h&&n!==!1?_.startTransition(()=>p()):p()},...p,"data-discover":!b&&e===`render`?`true`:void 0})});En.displayName=`Form`;function Dn(e){return`${e} must be used within a data router.  See https://reactrouter.com/en/main/routers/picking-a-router.`}function On(e){let t=_.useContext(Ye);return E(t,Dn(e)),t}function kn(e,{target:t,replace:n,mask:r,state:i,preventScrollReset:a,relative:o,viewTransition:s,defaultShouldRevalidate:c,useTransitions:l}={}){let u=gt(),d=pt(),f=vt(e,{relative:o});return _.useCallback(p=>{if(Jt(p,t)){p.preventDefault();let t=n===void 0?k(d)===k(f):n,m=()=>u(e,{replace:t,mask:r,state:i,preventScrollReset:a,relative:o,viewTransition:s,defaultShouldRevalidate:c});l?_.startTransition(()=>m()):m()}},[d,u,f,n,r,i,t,e,a,o,s,c,l])}var An=0,jn=()=>`__${String(++An)}__`;function Mn(){let{router:e}=On(`useSubmit`),{basename:t}=_.useContext(nt),n=Mt(),r=e.fetch,i=e.navigate;return _.useCallback(async(e,a={})=>{let{action:o,method:s,encType:c,formData:l,body:u}=$t(e,t);if(a.navigate===!1){let e=a.fetcherKey||jn();await r(e,n,a.action||o,{defaultShouldRevalidate:a.defaultShouldRevalidate,preventScrollReset:a.preventScrollReset,formData:l,body:u,formMethod:a.method||s,formEncType:a.encType||c,flushSync:a.flushSync})}else await i(a.action||o,{defaultShouldRevalidate:a.defaultShouldRevalidate,preventScrollReset:a.preventScrollReset,formData:l,body:u,formMethod:a.method||s,formEncType:a.encType||c,replace:a.replace,state:a.state,fromRouteId:n,flushSync:a.flushSync,viewTransition:a.viewTransition})},[r,i,t,n])}function Nn(e,{relative:t}={}){let{basename:n}=_.useContext(nt),r=_.useContext(it);E(r,`useFormAction must be used inside a RouteContext`);let[i]=r.matches.slice(-1),a={...vt(e||`.`,{relative:t})},o=pt();if(e==null){a.search=o.search;let e=new URLSearchParams(a.search),t=e.getAll(`index`);if(t.some(e=>e===``)){e.delete(`index`),t.filter(e=>e).forEach(t=>e.append(`index`,t));let n=e.toString();a.search=n?`?${n}`:``}}return(!e||e===`.`)&&i.route.index&&(a.search=a.search?a.search.replace(/^\?/,`?index&`):`?index`),n!==`/`&&(a.pathname=a.pathname===`/`?n:Ae([n,a.pathname])),k(a)}function Pn(e,{relative:t}={}){let n=_.useContext($e);E(n!=null,"`useViewTransitionState` must be used within `react-router-dom`'s `RouterProvider`.  Did you accidentally import `RouterProvider` from `react-router`?");let{basename:r}=On(`useViewTransitionState`),i=vt(e,{relative:t});if(!n.isTransitioning)return!1;let a=Se(n.currentLocation.pathname,r)||n.currentLocation.pathname,o=Se(n.nextLocation.pathname,r)||n.nextLocation.pathname;return ve(i.pathname,o)!=null||ve(i.pathname,a)!=null}var Fn=e=>e.replace(/([a-z0-9])([A-Z])/g,`$1-$2`).toLowerCase(),In=(...e)=>e.filter((e,t,n)=>!!e&&e.trim()!==``&&n.indexOf(e)===t).join(` `).trim(),Ln={xmlns:`http://www.w3.org/2000/svg`,width:24,height:24,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:2,strokeLinecap:`round`,strokeLinejoin:`round`},Rn=(0,_.forwardRef)(({color:e=`currentColor`,size:t=24,strokeWidth:n=2,absoluteStrokeWidth:r,className:i=``,children:a,iconNode:o,...s},c)=>(0,_.createElement)(`svg`,{ref:c,...Ln,width:t,height:t,stroke:e,strokeWidth:r?Number(n)*24/Number(t):n,className:In(`lucide`,i),...s},[...o.map(([e,t])=>(0,_.createElement)(e,t)),...Array.isArray(a)?a:[a]])),z=(e,t)=>{let n=(0,_.forwardRef)(({className:n,...r},i)=>(0,_.createElement)(Rn,{ref:i,iconNode:t,className:In(`lucide-${Fn(e)}`,n),...r}));return n.displayName=`${e}`,n},zn=z(`Activity`,[[`path`,{d:`M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2`,key:`169zse`}]]),Bn=z(`ArrowLeft`,[[`path`,{d:`m12 19-7-7 7-7`,key:`1l729n`}],[`path`,{d:`M19 12H5`,key:`x3x0zl`}]]),Vn=z(`ArrowRight`,[[`path`,{d:`M5 12h14`,key:`1ays0h`}],[`path`,{d:`m12 5 7 7-7 7`,key:`xquz4c`}]]),Hn=z(`ArrowUpRight`,[[`path`,{d:`M7 7h10v10`,key:`1tivn9`}],[`path`,{d:`M7 17 17 7`,key:`1vkiza`}]]),Un=z(`AudioLines`,[[`path`,{d:`M2 10v3`,key:`1fnikh`}],[`path`,{d:`M6 6v11`,key:`11sgs0`}],[`path`,{d:`M10 3v18`,key:`yhl04a`}],[`path`,{d:`M14 8v7`,key:`3a1oy3`}],[`path`,{d:`M18 5v13`,key:`123xd1`}],[`path`,{d:`M22 10v3`,key:`154ddg`}]]),Wn=z(`Blocks`,[[`rect`,{width:`7`,height:`7`,x:`14`,y:`3`,rx:`1`,key:`6d4xhi`}],[`path`,{d:`M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3`,key:`1fpvtg`}]]),Gn=z(`BookOpen`,[[`path`,{d:`M12 7v14`,key:`1akyts`}],[`path`,{d:`M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z`,key:`ruj8y`}]]),Kn=z(`Boxes`,[[`path`,{d:`M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z`,key:`lc1i9w`}],[`path`,{d:`m7 16.5-4.74-2.85`,key:`1o9zyk`}],[`path`,{d:`m7 16.5 5-3`,key:`va8pkn`}],[`path`,{d:`M7 16.5v5.17`,key:`jnp8gn`}],[`path`,{d:`M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z`,key:`8zsnat`}],[`path`,{d:`m17 16.5-5-3`,key:`8arw3v`}],[`path`,{d:`m17 16.5 4.74-2.85`,key:`8rfmw`}],[`path`,{d:`M17 16.5v5.17`,key:`k6z78m`}],[`path`,{d:`M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z`,key:`1xygjf`}],[`path`,{d:`M12 8 7.26 5.15`,key:`1vbdud`}],[`path`,{d:`m12 8 4.74-2.85`,key:`3rx089`}],[`path`,{d:`M12 13.5V8`,key:`1io7kd`}]]),qn=z(`BrainCircuit`,[[`path`,{d:`M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z`,key:`l5xja`}],[`path`,{d:`M9 13a4.5 4.5 0 0 0 3-4`,key:`10igwf`}],[`path`,{d:`M6.003 5.125A3 3 0 0 0 6.401 6.5`,key:`105sqy`}],[`path`,{d:`M3.477 10.896a4 4 0 0 1 .585-.396`,key:`ql3yin`}],[`path`,{d:`M6 18a4 4 0 0 1-1.967-.516`,key:`2e4loj`}],[`path`,{d:`M12 13h4`,key:`1ku699`}],[`path`,{d:`M12 18h6a2 2 0 0 1 2 2v1`,key:`105ag5`}],[`path`,{d:`M12 8h8`,key:`1lhi5i`}],[`path`,{d:`M16 8V5a2 2 0 0 1 2-2`,key:`u6izg6`}],[`circle`,{cx:`16`,cy:`13`,r:`.5`,key:`ry7gng`}],[`circle`,{cx:`18`,cy:`3`,r:`.5`,key:`1aiba7`}],[`circle`,{cx:`20`,cy:`21`,r:`.5`,key:`yhc1fs`}],[`circle`,{cx:`20`,cy:`8`,r:`.5`,key:`1e43v0`}]]),Jn=z(`Building2`,[[`path`,{d:`M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z`,key:`1b4qmf`}],[`path`,{d:`M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2`,key:`i71pzd`}],[`path`,{d:`M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2`,key:`10jefs`}],[`path`,{d:`M10 6h4`,key:`1itunk`}],[`path`,{d:`M10 10h4`,key:`tcdvrf`}],[`path`,{d:`M10 14h4`,key:`kelpxr`}],[`path`,{d:`M10 18h4`,key:`1ulq68`}]]),Yn=z(`ChevronDown`,[[`path`,{d:`m6 9 6 6 6-6`,key:`qrunsl`}]]),Xn=z(`ChevronRight`,[[`path`,{d:`m9 18 6-6-6-6`,key:`mthhwq`}]]),Zn=z(`CircleAlert`,[[`circle`,{cx:`12`,cy:`12`,r:`10`,key:`1mglay`}],[`line`,{x1:`12`,x2:`12`,y1:`8`,y2:`12`,key:`1pkeuh`}],[`line`,{x1:`12`,x2:`12.01`,y1:`16`,y2:`16`,key:`4dfq90`}]]),Qn=z(`CircleCheck`,[[`circle`,{cx:`12`,cy:`12`,r:`10`,key:`1mglay`}],[`path`,{d:`m9 12 2 2 4-4`,key:`dzmm74`}]]),$n=z(`ClipboardCheck`,[[`rect`,{width:`8`,height:`4`,x:`8`,y:`2`,rx:`1`,ry:`1`,key:`tgr4d6`}],[`path`,{d:`M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2`,key:`116196`}],[`path`,{d:`m9 14 2 2 4-4`,key:`df797q`}]]),er=z(`Clock`,[[`circle`,{cx:`12`,cy:`12`,r:`10`,key:`1mglay`}],[`polyline`,{points:`12 6 12 12 16 14`,key:`68esgv`}]]),tr=z(`Cloud`,[[`path`,{d:`M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z`,key:`p7xjir`}]]),nr=z(`Coins`,[[`circle`,{cx:`8`,cy:`8`,r:`6`,key:`3yglwk`}],[`path`,{d:`M18.09 10.37A6 6 0 1 1 10.34 18`,key:`t5s6rm`}],[`path`,{d:`M7 6h1v4`,key:`1obek4`}],[`path`,{d:`m16.71 13.88.7.71-2.82 2.82`,key:`1rbuyh`}]]),rr=z(`CreditCard`,[[`rect`,{width:`20`,height:`14`,x:`2`,y:`5`,rx:`2`,key:`ynyp8z`}],[`line`,{x1:`2`,x2:`22`,y1:`10`,y2:`10`,key:`1b3vmo`}]]),ir=z(`Database`,[[`ellipse`,{cx:`12`,cy:`5`,rx:`9`,ry:`3`,key:`msslwz`}],[`path`,{d:`M3 5V19A9 3 0 0 0 21 19V5`,key:`1wlel7`}],[`path`,{d:`M3 12A9 3 0 0 0 21 12`,key:`mv7ke4`}]]),ar=z(`Download`,[[`path`,{d:`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`,key:`ih7n3h`}],[`polyline`,{points:`7 10 12 15 17 10`,key:`2ggqvy`}],[`line`,{x1:`12`,x2:`12`,y1:`15`,y2:`3`,key:`1vk2je`}]]),or=z(`ExternalLink`,[[`path`,{d:`M15 3h6v6`,key:`1q9fwt`}],[`path`,{d:`M10 14 21 3`,key:`gplh6r`}],[`path`,{d:`M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6`,key:`a6xqqp`}]]),sr=z(`FileCheck2`,[[`path`,{d:`M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4`,key:`1pf5j1`}],[`path`,{d:`M14 2v4a2 2 0 0 0 2 2h4`,key:`tnqrlb`}],[`path`,{d:`m3 15 2 2 4-4`,key:`1lhrkk`}]]),cr=z(`FileText`,[[`path`,{d:`M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z`,key:`1rqfz7`}],[`path`,{d:`M14 2v4a2 2 0 0 0 2 2h4`,key:`tnqrlb`}],[`path`,{d:`M10 9H8`,key:`b1mrlr`}],[`path`,{d:`M16 13H8`,key:`t4e002`}],[`path`,{d:`M16 17H8`,key:`z1uh3a`}]]),lr=z(`Fingerprint`,[[`path`,{d:`M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4`,key:`1nerag`}],[`path`,{d:`M14 13.12c0 2.38 0 6.38-1 8.88`,key:`o46ks0`}],[`path`,{d:`M17.29 21.02c.12-.6.43-2.3.5-3.02`,key:`ptglia`}],[`path`,{d:`M2 12a10 10 0 0 1 18-6`,key:`ydlgp0`}],[`path`,{d:`M2 16h.01`,key:`1gqxmh`}],[`path`,{d:`M21.8 16c.2-2 .131-5.354 0-6`,key:`drycrb`}],[`path`,{d:`M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2`,key:`1tidbn`}],[`path`,{d:`M8.65 22c.21-.66.45-1.32.57-2`,key:`13wd9y`}],[`path`,{d:`M9 6.8a6 6 0 0 1 9 5.2v2`,key:`1fr1j5`}]]),ur=z(`Globe`,[[`circle`,{cx:`12`,cy:`12`,r:`10`,key:`1mglay`}],[`path`,{d:`M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20`,key:`13o1zl`}],[`path`,{d:`M2 12h20`,key:`9i4pu4`}]]),dr=z(`GraduationCap`,[[`path`,{d:`M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z`,key:`j76jl0`}],[`path`,{d:`M22 10v6`,key:`1lu8f3`}],[`path`,{d:`M6 12.5V16a6 3 0 0 0 12 0v-3.5`,key:`1r8lef`}]]),fr=z(`Headphones`,[[`path`,{d:`M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3`,key:`1xhozi`}]]),pr=z(`Headset`,[[`path`,{d:`M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z`,key:`12oyoe`}],[`path`,{d:`M21 16v2a4 4 0 0 1-4 4h-5`,key:`1x7m43`}]]),mr=z(`HeartPulse`,[[`path`,{d:`M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z`,key:`c3ymky`}],[`path`,{d:`M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27`,key:`1uw2ng`}]]),hr=z(`House`,[[`path`,{d:`M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8`,key:`5wwlr5`}],[`path`,{d:`M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z`,key:`1d0kgt`}]]),gr=z(`KeyRound`,[[`path`,{d:`M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z`,key:`1s6t7t`}],[`circle`,{cx:`16.5`,cy:`7.5`,r:`.5`,fill:`currentColor`,key:`w0ekpg`}]]),_r=z(`Layers`,[[`path`,{d:`M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z`,key:`zw3jo`}],[`path`,{d:`M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12`,key:`1wduqc`}],[`path`,{d:`M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17`,key:`kqbvx6`}]]),vr=z(`LoaderCircle`,[[`path`,{d:`M21 12a9 9 0 1 1-6.219-8.56`,key:`13zald`}]]),yr=z(`LockKeyhole`,[[`circle`,{cx:`12`,cy:`16`,r:`1`,key:`1au0dj`}],[`rect`,{x:`3`,y:`10`,width:`18`,height:`12`,rx:`2`,key:`6s8ecr`}],[`path`,{d:`M7 10V7a5 5 0 0 1 10 0v3`,key:`1pqi11`}]]),br=z(`LogIn`,[[`path`,{d:`M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4`,key:`u53s6r`}],[`polyline`,{points:`10 17 15 12 10 7`,key:`1ail0h`}],[`line`,{x1:`15`,x2:`3`,y1:`12`,y2:`12`,key:`v6grx8`}]]),xr=z(`LogOut`,[[`path`,{d:`M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4`,key:`1uf3rs`}],[`polyline`,{points:`16 17 21 12 16 7`,key:`1gabdz`}],[`line`,{x1:`21`,x2:`9`,y1:`12`,y2:`12`,key:`1uyos4`}]]),Sr=z(`Mail`,[[`rect`,{width:`20`,height:`16`,x:`2`,y:`4`,rx:`2`,key:`18n3k1`}],[`path`,{d:`m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7`,key:`1ocrg3`}]]),Cr=z(`Menu`,[[`line`,{x1:`4`,x2:`20`,y1:`12`,y2:`12`,key:`1e0a9i`}],[`line`,{x1:`4`,x2:`20`,y1:`6`,y2:`6`,key:`1owob3`}],[`line`,{x1:`4`,x2:`20`,y1:`18`,y2:`18`,key:`yk5zj1`}]]),wr=z(`Network`,[[`rect`,{x:`16`,y:`16`,width:`6`,height:`6`,rx:`1`,key:`4q2zg0`}],[`rect`,{x:`2`,y:`16`,width:`6`,height:`6`,rx:`1`,key:`8cvhb9`}],[`rect`,{x:`9`,y:`2`,width:`6`,height:`6`,rx:`1`,key:`1egb70`}],[`path`,{d:`M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3`,key:`1jsf9p`}],[`path`,{d:`M12 12V8`,key:`2874zd`}]]),Tr=z(`Orbit`,[[`circle`,{cx:`12`,cy:`12`,r:`3`,key:`1v7zrd`}],[`circle`,{cx:`19`,cy:`5`,r:`2`,key:`mhkx31`}],[`circle`,{cx:`5`,cy:`19`,r:`2`,key:`v8kfzx`}],[`path`,{d:`M10.4 21.9a10 10 0 0 0 9.941-15.416`,key:`eohfx2`}],[`path`,{d:`M13.5 2.1a10 10 0 0 0-9.841 15.416`,key:`19pvbm`}]]),Er=z(`Palette`,[[`circle`,{cx:`13.5`,cy:`6.5`,r:`.5`,fill:`currentColor`,key:`1okk4w`}],[`circle`,{cx:`17.5`,cy:`10.5`,r:`.5`,fill:`currentColor`,key:`f64h9f`}],[`circle`,{cx:`8.5`,cy:`7.5`,r:`.5`,fill:`currentColor`,key:`fotxhn`}],[`circle`,{cx:`6.5`,cy:`12.5`,r:`.5`,fill:`currentColor`,key:`qy21gx`}],[`path`,{d:`M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z`,key:`12rzf8`}]]),Dr=z(`Plug`,[[`path`,{d:`M12 22v-5`,key:`1ega77`}],[`path`,{d:`M9 8V2`,key:`14iosj`}],[`path`,{d:`M15 8V2`,key:`18g5xt`}],[`path`,{d:`M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z`,key:`osxo6l`}]]),Or=z(`ReceiptText`,[[`path`,{d:`M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z`,key:`q3az6g`}],[`path`,{d:`M14 8H8`,key:`1l3xfs`}],[`path`,{d:`M16 12H8`,key:`1fr5h0`}],[`path`,{d:`M13 16H8`,key:`wsln4y`}]]),kr=z(`Rocket`,[[`path`,{d:`M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z`,key:`m3kijz`}],[`path`,{d:`m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z`,key:`1fmvmk`}],[`path`,{d:`M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0`,key:`1f8sc4`}],[`path`,{d:`M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5`,key:`qeys4`}]]),Ar=z(`Search`,[[`circle`,{cx:`11`,cy:`11`,r:`8`,key:`4ej97u`}],[`path`,{d:`m21 21-4.3-4.3`,key:`1qie3q`}]]),jr=z(`Server`,[[`rect`,{width:`20`,height:`8`,x:`2`,y:`2`,rx:`2`,ry:`2`,key:`ngkwjq`}],[`rect`,{width:`20`,height:`8`,x:`2`,y:`14`,rx:`2`,ry:`2`,key:`iecqi9`}],[`line`,{x1:`6`,x2:`6.01`,y1:`6`,y2:`6`,key:`16zg32`}],[`line`,{x1:`6`,x2:`6.01`,y1:`18`,y2:`18`,key:`nzw8ys`}]]),Mr=z(`Settings`,[[`path`,{d:`M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z`,key:`1qme2f`}],[`circle`,{cx:`12`,cy:`12`,r:`3`,key:`1v7zrd`}]]),Nr=z(`ShieldCheck`,[[`path`,{d:`M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z`,key:`oel41y`}],[`path`,{d:`m9 12 2 2 4-4`,key:`dzmm74`}]]),Pr=z(`Shield`,[[`path`,{d:`M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z`,key:`oel41y`}]]),Fr=z(`ShoppingCart`,[[`circle`,{cx:`8`,cy:`21`,r:`1`,key:`jimo8o`}],[`circle`,{cx:`19`,cy:`21`,r:`1`,key:`13723u`}],[`path`,{d:`M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12`,key:`9zh506`}]]),Ir=z(`Store`,[[`path`,{d:`m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7`,key:`ztvudi`}],[`path`,{d:`M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8`,key:`1b2hhj`}],[`path`,{d:`M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4`,key:`2ebpfo`}],[`path`,{d:`M2 7h20`,key:`1fcdvo`}],[`path`,{d:`M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7`,key:`6c3vgh`}]]),Lr=z(`UsersRound`,[[`path`,{d:`M18 21a8 8 0 0 0-16 0`,key:`3ypg7q`}],[`circle`,{cx:`10`,cy:`8`,r:`5`,key:`o932ke`}],[`path`,{d:`M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3`,key:`10s06x`}]]),Rr=z(`Waves`,[[`path`,{d:`M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1`,key:`knzxuh`}],[`path`,{d:`M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1`,key:`2jd2cc`}],[`path`,{d:`M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1`,key:`rd2r6e`}]]),zr=z(`Workflow`,[[`rect`,{width:`8`,height:`8`,x:`3`,y:`3`,rx:`2`,key:`by2w9f`}],[`path`,{d:`M7 11v4a2 2 0 0 0 2 2h4`,key:`xkn7yn`}],[`rect`,{width:`8`,height:`8`,x:`13`,y:`13`,rx:`2`,key:`1cgmvn`}]]),Br=z(`Zap`,[[`path`,{d:`M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z`,key:`1xq2db`}]]),Vr=o((e=>{var t=d(),n=Symbol.for(`react.element`),r=Symbol.for(`react.fragment`),i=Object.prototype.hasOwnProperty,a=t.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,o={key:!0,ref:!0,__self:!0,__source:!0};function s(e,t,r){var s,c={},l=null,u=null;for(s in r!==void 0&&(l=``+r),t.key!==void 0&&(l=``+t.key),t.ref!==void 0&&(u=t.ref),t)i.call(t,s)&&!o.hasOwnProperty(s)&&(c[s]=t[s]);if(e&&e.defaultProps)for(s in t=e.defaultProps,t)c[s]===void 0&&(c[s]=t[s]);return{$$typeof:n,type:e,key:l,ref:u,props:c,_owner:a.current}}e.Fragment=r,e.jsx=s,e.jsxs=s})),B=o(((e,t)=>{t.exports=Vr()}))();function Hr({hasRecentEvidence:e=!1,lastSeen:t=`No recent signed check`}){return(0,B.jsxs)(`div`,{className:`core-pulse-shell `+(e?`has-evidence`:`no-evidence`),"aria-label":`Rosie Core orchestration hub. `+t,children:[(0,B.jsxs)(`div`,{className:`core-energy-field`,"aria-hidden":`true`,children:[(0,B.jsx)(`span`,{className:`core-energy-orbit orbit-one`}),(0,B.jsx)(`span`,{className:`core-energy-orbit orbit-two`}),(0,B.jsx)(`span`,{className:`core-energy-orbit orbit-three`}),(0,B.jsx)(`span`,{className:`core-energy-flare flare-one`}),(0,B.jsx)(`span`,{className:`core-energy-flare flare-two`})]}),(0,B.jsxs)(`div`,{className:`core-pulse-core`,children:[(0,B.jsxs)(`svg`,{className:`core-crest`,viewBox:`0 0 132 122`,role:`img`,"aria-label":`Metallic gold Rosie R with AI star`,children:[(0,B.jsxs)(`defs`,{children:[(0,B.jsxs)(`linearGradient`,{id:`core-foil`,x1:`0`,y1:`0`,x2:`1`,y2:`1`,children:[(0,B.jsx)(`stop`,{offset:`0`,stopColor:`#a76524`}),(0,B.jsx)(`stop`,{offset:`.16`,stopColor:`#fff2c5`}),(0,B.jsx)(`stop`,{offset:`.33`,stopColor:`#c98732`}),(0,B.jsx)(`stop`,{offset:`.52`,stopColor:`#fff8df`}),(0,B.jsx)(`stop`,{offset:`.73`,stopColor:`#c17c26`}),(0,B.jsx)(`stop`,{offset:`.89`,stopColor:`#ffe2a0`}),(0,B.jsx)(`stop`,{offset:`1`,stopColor:`#985d20`})]}),(0,B.jsx)(`filter`,{id:`crest-glow`,x:`-40%`,y:`-40%`,width:`180%`,height:`180%`,children:(0,B.jsx)(`feGaussianBlur`,{stdDeviation:`3`})})]}),(0,B.jsx)(`path`,{d:`M28 108 V13 H75 C108 13 113 49 86 59 C114 64 105 96 117 108 H88 C78 94 89 72 62 71 H54 V108 Z M54 34 V52 H75 C88 52 88 34 75 34 Z`,fill:`#f6ad45`,opacity:`.4`,filter:`url(#crest-glow)`}),(0,B.jsx)(`path`,{d:`M28 108 V13 H75 C108 13 113 49 86 59 C114 64 105 96 117 108 H88 C78 94 89 72 62 71 H54 V108 Z M54 34 V52 H75 C88 52 88 34 75 34 Z`,fill:`url(#core-foil)`,fillRule:`evenodd`,stroke:`#fff2c4`,strokeWidth:`.8`}),(0,B.jsx)(`path`,{d:`M112 8 L116 21 L129 25 L116 29 L112 42 L108 29 L95 25 L108 21 Z`,fill:`#fff6cd`}),(0,B.jsx)(`circle`,{cx:`112`,cy:`25`,r:`9`,fill:`#ffe1a1`,opacity:`.35`,filter:`url(#crest-glow)`})]}),(0,B.jsx)(`strong`,{children:`Rosie Core`}),(0,B.jsx)(`small`,{children:`ORCHESTRATION HEART`}),(0,B.jsx)(`span`,{className:`core-pulse-beat`,"aria-hidden":`true`,children:(0,B.jsx)(`svg`,{viewBox:`0 0 160 25`,preserveAspectRatio:`none`,children:(0,B.jsx)(`path`,{d:`M0 13 H48 L58 13 L65 5 L72 23 L82 1 L93 14 L160 14`,fill:`none`,stroke:`currentColor`,strokeWidth:`1.7`,strokeLinecap:`round`,strokeLinejoin:`round`})})}),(0,B.jsx)(`span`,{className:`core-pulse-caption`,children:e?`Recent signed Core activity`:`Awaiting current verification`})]})]})}async function Ur(e,t,n=t===void 0?`GET`:`POST`){if(!e.startsWith(`/native/`)||new URL(e,location.origin).origin!==location.origin)throw Error(`Invalid Core endpoint`);let r=t instanceof FormData,i=await fetch(e,{method:n,credentials:`same-origin`,cache:`no-store`,redirect:`error`,headers:{Accept:`application/json`,...!r&&t!==void 0?{"Content-Type":`application/json`}:{}},body:t===void 0?void 0:r?t:JSON.stringify(t)});if(!i.headers.get(`content-type`)?.includes(`application/json`))throw Object.assign(Error(`Core returned an unexpected response.`),{status:i.status});let a=await i.json();if(!i.ok){let e=a?.error,t=typeof e==`string`?e:e?.message??a?.detail??`The requested Core operation is unavailable.`;throw Object.assign(Error(t),{status:i.status,code:e?.code,data:a,response:{status:i.status,data:a}})}return a}var Wr=e=>{if(typeof e!=`string`||!/^[A-Za-z][A-Za-z0-9_]{0,95}$/.test(e))throw Error(`Invalid Core resource name`);return encodeURIComponent(e)};function Gr(e){let t=new URL(typeof e==`string`?e:`/`,location.origin);return t.origin!==location.origin||!t.pathname.startsWith(`/`)||t.pathname.startsWith(`//`)||t.pathname.includes(`\\`)?`/`:t.pathname+t.search+t.hash}var Kr=new Proxy(Object.create(null),{get(e,t){if(typeof t!=`string`||t===`then`)return;let n=`/native/exact-api/entities/`+Wr(t),r=async e=>(await Ur(n+`/query`,e)).data,i=async e=>(await Ur(n+`/mutate`,e)).data;return{list:(e,t,n,i)=>r({operation:`list`,sort:e,limit:t,skip:n,fields:i}),filter:(e,t,n,i,a)=>r({operation:`filter`,filter:e,sort:t,limit:n,skip:i,fields:a}),get:e=>r({operation:`get`,id:e}),create:e=>i({operation:`create`,data:e}),update:(e,t)=>i({operation:`update`,id:e,data:t}),delete:e=>i({operation:`delete`,id:e}),bulkCreate:e=>i({operation:`bulkCreate`,data:e})}}});function qr(e){if(!e||!Object.values(e).some(e=>e instanceof Blob))return e;let t=new FormData;for(let[n,r]of Object.entries(e))t.append(n,r instanceof Blob||typeof r==`string`?r:JSON.stringify(r));return t}var Jr={app:{getPublicSettings:()=>Ur(`/native/exact-api/app/public-settings`)},auth:{me:()=>Ur(`/native/exact-api/auth/me`),async logout(e){await Ur(`/native/auth/sign-out`,{}),e&&location.assign(Gr(e))},redirectToLogin:e=>location.assign(`/login?returnTo=`+encodeURIComponent(Gr(e))),register:e=>Ur(`/native/exact-api/auth/register`,e),verifyOtp:e=>Ur(`/native/exact-api/auth/verify-otp`,e),resendOtp:e=>Ur(`/native/exact-api/auth/resend-otp`,{email:e}),resetPasswordRequest:e=>Ur(`/native/exact-api/auth/request-password-reset`,{email:e}),resetPassword:({resetToken:e,newPassword:t})=>Ur(`/native/auth/reset-password`,{token:e,newPassword:t}),async loginWithProvider(e,t){let n=await Ur(`/native/exact-api/auth/provider`,{provider:e,returnTo:Gr(t)});if(!n?.path||!n.path.startsWith(`/native/`))throw Error(`The identity provider is unavailable.`);location.assign(Gr(n.path))},setToken(){throw Error(`Native Core uses secure session cookies. Sign in through Core.`)}},entities:Kr,functions:{async invoke(e,t={}){return{data:await Ur(`/native/exact-api/functions/`+Wr(e),qr(t))}}},integrations:{Core:{UploadFile:e=>Ur(`/native/exact-api/storage/upload`,qr(e)),CreateFileSignedUrl:e=>Ur(`/native/exact-api/storage/signed-url`,e)}},connectors:{connectAppUser:e=>Ur(`/native/exact-api/connectors/connect`,{connectorId:e})}};function Yr({apps:e=[],commandConnection:t,onNavigate:n,preview:r=!1}){let[i,a]=(0,_.useState)(null);(0,_.useEffect)(()=>{if(r)return;let e=!0;return Jr.functions.invoke(`coreVipSupportReadiness`,{action:`status`}).then(t=>{let n=t?.data||t;e&&a(n?.ok===!0&&n?.contract===`rosie.core.vip_support_activation_status.v1`?n:{unavailable:!0})}).catch(()=>{e&&a({unavailable:!0})}),()=>{e=!1}},[r]);let o=e.find(e=>e.app_key===`commandxr`),s=t?`Signed staging verified`:`Core control surface`,c=!r&&o?.lifecycle===`private_development`?`https://commandcenter.rosieai.tech/`:null,l=[{name:`VIP Phone Support`,sub:`Rosie · Captain Patch · Lieutenant Bolt`,status:r?`Restricted verification`:i?.voice?.call_ready===!0?`Browser calling verified`:i?.unavailable?`Readiness unavailable`:i?`Voice gateway pending`:`Checking gateway…`,level:i?.voice?.call_ready===!0?`good`:`pending`,Icon:pr,tab:`Agent Gateway`},{name:`Guardian`,sub:`Signed tickets, escalation & recovery`,status:`Execution acceptance pending`,level:`pending`,Icon:Pr,tab:`Agent Gateway`},{name:`Command Center`,sub:c?`Open private workspace`:`Internal engineering operations`,status:s,level:t?`good`:`neutral`,Icon:zr,tab:`Agent Gateway`,href:c},{name:`Command XR`,sub:`Private multi-agent engineering`,status:t?s:o?`Registered · `+(o.connection_status===`not_connected`?`unverified`:`staging gated`):`Registry status unverified`,level:t?`good`:`neutral`,Icon:qn,tab:`System Architecture`},{name:`Probo GRC`,sub:`SOC 2 / ISO evidence services`,status:`Service integration gated`,level:`pending`,Icon:$n,tab:`Integration Operations`}];return(0,B.jsxs)(`section`,{className:`core-ops-section`,"aria-label":`Core operational services`,children:[(0,B.jsxs)(`div`,{className:`core-panel-heading`,children:[(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`span`,{className:`core-ops-eyebrow`,children:`CORE INFRASTRUCTURE`}),(0,B.jsx)(`h2`,{children:`Operational nerve center`})]}),(0,B.jsx)(`span`,{children:`Internal services · separate from customer products`})]}),(0,B.jsx)(`div`,{className:`core-ops-cards`,children:l.map(e=>{let t=r?`Status requires login`:e.status,i={className:`core-ops-card`,title:e.sub+` · `+t},a=(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(`span`,{className:`core-ops-icon`,children:(0,B.jsx)(e.Icon,{size:21,strokeWidth:1.8})}),(0,B.jsxs)(`span`,{className:`core-ops-copy`,children:[(0,B.jsx)(`strong`,{children:e.name}),(0,B.jsx)(`small`,{children:e.sub}),(0,B.jsxs)(`span`,{className:`core-ops-indicator core-ops-`+e.level,children:[(0,B.jsx)(`i`,{"aria-hidden":`true`}),t]})]}),(0,B.jsx)(or,{size:12,className:`core-ops-external`,"aria-hidden":`true`})]});return e.href?(0,B.jsx)(`a`,{...i,href:e.href,target:`_blank`,rel:`noopener noreferrer`,children:a},e.name):(0,B.jsx)(`button`,{type:`button`,...i,onClick:()=>n(e.tab),children:a},e.name)})})]})}var Xr=Object.freeze({connected_staging_receipts_only:{label:`Signed staging receipts`,short:`Staging connected`,evidence:`Signed staging event receipts recorded; billing and customer release unverified`},connected_staging_health_receipts_only:{label:`Staging health + receipts`,short:`Staging connected`,evidence:`Staging health and signed receipts observed; customer operations unverified`},staging_signed_health_verified:{label:`Signed staging health`,short:`Staging connected`,evidence:`Signed staging health acknowledged; billing and full product readiness unverified`}}),Zr=`core_service_integrated_customer_activation_pending`,Qr=new Set([`code_deployed_pending_identity_and_financial_acceptance`,`code_deployed_staging_credentials_and_billing_unverified`,`code_deployed_admin_signed_acceptance_pending`,`migration_in_progress`,`staging_receipts_pending`]);function $r(e){if(!e)return Object.freeze({level:`muted`,label:`Not registered`,detail:`Product not registered in Rosie Core`,stage:`none`});let t=String(e.connection_status||`not_connected`).trim().toLowerCase(),n=Xr[t];return n?Object.freeze({level:`good`,label:n.short,detail:n.evidence,stage:`verified_staging`}):t===`connected`?Object.freeze({level:`pending`,label:`Registry connected`,detail:`Connection flag present; signed transport proof and tenant/billing acceptance not established`,stage:`registry_only`}):t===Zr?Object.freeze({level:`pending`,label:`Core software linked`,detail:`Core V2 service code merged and signed staging transport previously verified; customer membership, subscription, fresh heartbeat and paid execution still pending`,stage:`software_linked`}):Qr.has(t)||t.startsWith(`code_deployed_`)?Object.freeze({level:`pending`,label:`Integration pending`,detail:t.replaceAll(`_`,` `)+`; not yet verified as connected`,stage:`pending`}):Object.freeze({level:`muted`,label:`Not connected`,detail:t.replaceAll(`_`,` `),stage:`none`})}var ei=[{name:`Voice IQ`,match:/voice[\s_-]*iq|voiceiq/i,Icon:Rr},{name:`Email IQ`,match:/email[\s_-]*iq|emailiq/i,Icon:Sr},{name:`InsureIQ`,match:/insure[\s_-]*iq|underwriter[\s_-]*iq/i,Icon:Nr},{name:`Settlement IQ`,match:/settlement[\s_-]*iq|settlementiq/i,Icon:_r},{name:`BOB Training`,match:/bob|training intelligence/i,Icon:Kn},{name:`Direct D`,match:/direct[\s_-]*d|directd/i,Icon:_r},{name:`Agent War Room`,match:/war[\s_-]*room|agent[\s_-]*war/i,Icon:wr},{name:`CRM Plugins`,match:/crmplugins|crm intelligence plugins/i,Icon:wr},{name:`Meeting IQ`,match:/meetingiq|meeting iq/i,Icon:zr},{name:`Command XR`,match:/commandxr|command xr/i,Icon:wr},{name:`Fundraising IQ`,match:/fundraisingiq|fundraising iq/i,Icon:nr},{name:`TesterIQ`,match:/testeriq|tester iq/i,Icon:Nr}],ti=e=>(e?.component===`core_product_signed_connection_read_only`&&e.status===`staging_service_verified`||e?.app_key===`commandxr`&&e.component===`commandxr_signed_staging_health`&&[`healthy`,`degraded`,`unhealthy`].includes(e.status))&&Number.isFinite(Date.parse(e.occurred_at))&&Date.now()-Date.parse(e.occurred_at)>=0&&Date.now()-Date.parse(e.occurred_at)<72e5,ni=[`Zoho`,`Salesforce`,`PagePixels`,`Stripe`,`Neon`,`Abracadabra`],ri=e=>Number(e||0).toLocaleString(`en-US`),ii=e=>{if(!e)return`No timestamp`;let t=new Date(e);return Number.isNaN(t.getTime())?`No timestamp`:t.toLocaleString(void 0,{dateStyle:`medium`,timeStyle:`short`})},ai=e=>[e?.display_name,e?.app_key,e?.category].filter(Boolean).join(` `);function oi({title:e,detail:t,Icon:n,status:r=`neutral`,onClick:i}){return(0,B.jsxs)(`button`,{type:`button`,className:`core-live-status`,onClick:i,children:[(0,B.jsxs)(`span`,{className:`core-live-status-top`,children:[(0,B.jsx)(n,{size:20}),(0,B.jsx)(`span`,{children:e})]}),(0,B.jsx)(`span`,{className:`core-live-status-detail `+(r===`good`?`core-text-good`:``),children:t}),(0,B.jsx)(`span`,{className:`core-live-status-wave`,"aria-hidden":`true`})]})}function si({item:e,app:t,preview:n=!1,evidence:r,commandConnection:i}){let a=n?{label:`Status requires login`,level:`muted`,detail:`Authorized login required`}:r?{label:`Signed staging check`,level:`good`,detail:`Recent read-only signed Core service health check. This does not establish uptime, customer access, billing or production launch.`}:i?{label:`Signed staging verified`,level:`good`,detail:`Read-only Command XR connection verified on `+ii(i.last_verified_at)+`.`}:$r(t),o=e.Icon,s=a.level===`good`?`core-signal-connected`:a.level===`pending`?`core-signal-pending`:`core-signal-muted`,c=n?`Private system status requires authorized sign-in`:a.detail+(t?.last_seen_at?` · Last registry heartbeat: `+ii(t.last_seen_at):` · No current heartbeat reported`);return(0,B.jsxs)(`div`,{className:`core-live-product core-live-product-`+a.level,title:c,"aria-label":e.name+`: `+a.label+`. `+a.detail,children:[(0,B.jsx)(`span`,{className:`core-live-product-icon`,children:(0,B.jsx)(o,{size:20})}),(0,B.jsx)(`span`,{className:`core-live-product-name`,children:e.name}),(0,B.jsxs)(`span`,{className:`core-live-product-state `+(a.level===`good`?`core-text-good`:a.level===`pending`?`core-text-pending`:``),children:[(0,B.jsx)(`span`,{className:`core-signal-light `+s,"aria-hidden":`true`}),a.label]})]})}function V({label:e,detail:t,Icon:n}){return(0,B.jsxs)(`div`,{className:`core-live-activity-line`,children:[(0,B.jsx)(n,{size:16}),(0,B.jsx)(`span`,{children:e}),(0,B.jsx)(`strong`,{children:t})]})}function ci({data:e,busy:t,error:n,onNavigate:r,preview:i=!1}){let a=e?.applications||[],o=e?.integrationEdges||[],s=e?.events||[],c=e?.usage||[],l=e?.health||[],u=e?.billing||[],d=!i&&a.some(e=>e.app_key===`commandxr`&&e.lifecycle===`private_development`)?o.find(e=>e.edge_key===`commandxr-to-core-staging`&&e.source_node===`commandxr`&&e.target_node===`core`&&e.contract_name===`rosie.core.commandxr.preflight.v1`&&e.deployment_status===`staging_signed_read_only_core_connection_verified`&&Number.isFinite(Date.parse(e.last_verified_at))&&Date.parse(e.last_verified_at)<=Date.now()):null,f=new Set,p=ei.map(e=>{let t=a.find(t=>!f.has(t.id||t.app_key)&&e.match.test(ai(t)));return t&&f.add(t.id||t.app_key),{...e,app:t}}),m=a.filter(e=>!f.has(e.id||e.app_key)),h=new Map;for(let e of[...l].sort((e,t)=>Date.parse(t.occurred_at||0)-Date.parse(e.occurred_at||0)))ti(e)&&!h.has(e.app_key)&&h.set(e.app_key,e);let g=a.filter(e=>h.has(e.app_key)).length,v=[...h.values()].sort((e,t)=>Date.parse(t.occurred_at)-Date.parse(e.occurred_at))[0],y=o.filter(e=>/verified|active|production/i.test(String(e.evidence_status||``))&&/verified|live|production/i.test(String(e.deployment_status||``))).length,b=[...l].sort((e,t)=>new Date(t.occurred_at||0).getTime()-new Date(e.occurred_at||0).getTime())[0],x=[...s].sort((e,t)=>new Date(t.occurred_at||0).getTime()-new Date(e.occurred_at||0).getTime())[0],S=e=>{let t=o.find(t=>[t.edge_key,t.source_node,t.target_node,t.contract_name].some(t=>String(t||``).toLowerCase().includes(e.toLowerCase())));return t?/production|live/i.test(t.deployment_status||``)&&/verified/i.test(t.evidence_status||``)?{label:`Verified`,kind:`good`}:/staging/i.test(t.deployment_status||``)?{label:`Staging`,kind:`neutral`}:{label:t.deployment_status?.replaceAll(`_`,` `)||`Registered`,kind:`neutral`}:{label:`Not verified`,kind:`muted`}};return(0,B.jsxs)(`section`,{className:`core-command`,"aria-label":`Rosie Core Command Center`,children:[(0,B.jsxs)(`div`,{className:`core-command-heading`,children:[(0,B.jsxs)(`div`,{children:[(0,B.jsxs)(`div`,{className:`core-crumb`,children:[`ROSIE AI `,(0,B.jsx)(`span`,{children:` / `}),` PLATFORM OPERATIONS`]}),(0,B.jsxs)(`h1`,{children:[`Rosie Core Command Center `,(0,B.jsxs)(`span`,{className:`core-data-badge`,children:[(0,B.jsx)(`span`,{className:i||n?`core-live-idle-dot`:`core-live-dot`}),` `,i?`DESIGN PREVIEW`:t?`Refreshing…`:n?`Partial data`:`Core read models`]})]}),(0,B.jsx)(`p`,{children:`One intelligence platform. Shared identity, organizational access, credit metering, centralized billing and governed integrations across the Rosie ecosystem.`})]}),(0,B.jsxs)(`button`,{type:`button`,onClick:()=>r(`System Architecture`),className:`core-outline-action`,children:[(0,B.jsx)(wr,{size:16}),` System architecture `,(0,B.jsx)(Hn,{size:15})]})]}),(0,B.jsxs)(`div`,{className:`core-status-grid`,children:[(0,B.jsx)(oi,{title:`Shared identity`,detail:i?`Tenant access control`:`Core access controlled`,Icon:lr,onClick:()=>r(`Seat Privacy Standard`)}),(0,B.jsx)(oi,{title:`Central billing`,detail:i?`Stripe & ledger layer`:ri(u.length)+` projections loaded`,Icon:ir,status:!i&&u.length?`good`:`neutral`,onClick:()=>r(`Billing & Revenue`)}),(0,B.jsx)(oi,{title:`AI credits`,detail:i?`Metering & usage ledger`:ri(c.length)+` usage records loaded`,Icon:nr,status:!i&&c.length?`good`:`neutral`,onClick:()=>r(`AI Credits`)}),(0,B.jsx)(oi,{title:`Organizations`,detail:i?`Tenant-scoped services`:`Tenant boundaries`,Icon:Jn,onClick:()=>r(`Organization`)}),(0,B.jsx)(oi,{title:`Event sync`,detail:i?`Signed event contracts`:ri(g)+` staging links · `+ri(s.length)+` product events`,Icon:zr,status:!i&&(g||s.length)?`good`:`neutral`,onClick:()=>r(`Integration Operations`)})]}),(0,B.jsxs)(`div`,{className:`core-live-workspace`,children:[(0,B.jsxs)(`section`,{className:`core-network-panel`,children:[(0,B.jsxs)(`div`,{className:`core-panel-heading`,children:[(0,B.jsx)(`h2`,{children:`Rosie Ecosystem · Connected Systems`}),(0,B.jsx)(`span`,{children:i?`Products · shared Core platform`:ri(g)+` recent signed checks / `+ri(a.length)+` registered`})]}),(0,B.jsx)(`p`,{className:`core-network-description`,children:i?`System architecture and integration layers. Sign in to view verified product connectivity and operational health.`:`Bright green = signed staging evidence (recent service checks or recorded receipts); gold = integration pending; gray = no verified link. These signals do not certify availability, tenant access, billing or production.`}),(0,B.jsxs)(`div`,{className:`core-connection-legend`,"aria-label":`Connection status legend`,children:[(0,B.jsxs)(`span`,{children:[(0,B.jsx)(`i`,{className:`core-signal-light core-signal-connected`,"aria-hidden":`true`}),`Signed staging evidence`]}),(0,B.jsxs)(`span`,{children:[(0,B.jsx)(`i`,{className:`core-signal-light core-signal-pending`,"aria-hidden":`true`}),`In progress`]}),(0,B.jsxs)(`span`,{children:[(0,B.jsx)(`i`,{className:`core-signal-light core-signal-muted`,"aria-hidden":`true`}),`Not verified`]})]}),(0,B.jsxs)(`div`,{className:`core-network-visual `+(g?`core-network-has-proof`:``),children:[(0,B.jsx)(`svg`,{className:`core-network-wires`,viewBox:`0 0 780 415`,preserveAspectRatio:`none`,"aria-hidden":`true`,children:[35,104,173,242,311,380].map((e,t)=>(0,B.jsxs)(_.Fragment,{children:[(0,B.jsx)(`path`,{d:`M 231 ${e} C 292 ${e}, 273 ${204+(t-2.5)*11}, 322 ${204+(t-2.5)*11}`}),(0,B.jsx)(`path`,{d:`M 458 ${204+(t-2.5)*11} C 510 ${204+(t-2.5)*11}, 490 ${e}, 549 ${e}`})]},e))}),(0,B.jsx)(`div`,{className:`core-live-product-stack`,children:p.slice(0,6).map(e=>(0,B.jsx)(si,{item:e,app:e.app,evidence:h.get(e.app?.app_key),preview:i},e.name))}),(0,B.jsx)(Hr,{hasRecentEvidence:!i&&g>0,lastSeen:v?`Last signed check `+ii(v.occurred_at):`No current signed check`}),(0,B.jsx)(`div`,{className:`core-live-product-stack`,children:p.slice(6,12).map(e=>(0,B.jsx)(si,{item:e,app:e.app,evidence:h.get(e.app?.app_key),commandConnection:e.app?.app_key===`commandxr`?d:null,preview:i},e.name))})]}),m.length>0&&(0,B.jsxs)(`div`,{className:`core-more-products`,children:[(0,B.jsx)(`span`,{children:`Additional registered products`}),(0,B.jsx)(`div`,{children:m.map(e=>{let t=$r(e);return(0,B.jsxs)(`span`,{className:`core-extra-app core-extra-`+t.level,title:t.detail,children:[(0,B.jsx)(`i`,{className:`core-signal-light core-signal-`+(t.level===`good`?`connected`:t.level===`pending`?`pending`:`muted`),"aria-hidden":`true`}),e.display_name||e.app_key,` · `,t.label]},e.id||e.app_key)})})]})]}),(0,B.jsxs)(`aside`,{className:`core-live-activity`,children:[(0,B.jsxs)(`div`,{className:`core-panel-heading`,children:[(0,B.jsx)(`h2`,{children:i?`Core operating layers`:`Registry & activity`}),(0,B.jsx)(`span`,{className:`core-activity-kind`,children:i?`Private telemetry`:`Read-only`})]}),(0,B.jsx)(V,{label:`Recent signed service checks`,detail:i?`Signed contracts`:ri(g)+` verified`,Icon:zn}),(0,B.jsx)(V,{label:`Product event feed`,detail:i?`Event contracts`:ri(s.length)+` loaded`,Icon:zr}),(0,B.jsx)(V,{label:`Usage ledger`,detail:i?`Metered`:ri(c.length)+` records`,Icon:nr}),(0,B.jsx)(V,{label:`Billing state`,detail:i?`Governed`:ri(u.length)+` projections`,Icon:ir}),(0,B.jsx)(V,{label:`Health snapshots`,detail:i?`Restricted`:ri(l.length)+` loaded`,Icon:mr}),(0,B.jsx)(V,{label:`Product registry`,detail:i?`Org-scoped`:ri(a.length),Icon:Kn}),(0,B.jsxs)(`div`,{className:`core-recent-activity`,children:[(0,B.jsx)(`div`,{className:`core-recent-label`,children:i?`Shared services`:`Latest reported event`}),(0,B.jsx)(`div`,{children:i?`One Core identity · billing · metering`:x?.event_name||`No event records received`}),(0,B.jsx)(`small`,{children:i?`Connection evidence available to admins`:ii(x?.occurred_at)})]}),(0,B.jsxs)(`div`,{className:`core-recent-activity`,children:[(0,B.jsx)(`div`,{className:`core-recent-label`,children:i?`Security boundary`:`Latest health report`}),(0,B.jsx)(`div`,{children:i?`Abracadabra · organization isolation`:b?(b.component||`Component`)+` · `+(b.status||`unreported`):`No verified health report`}),(0,B.jsx)(`small`,{children:i?`No private data in this preview`:ii(b?.occurred_at)})]})]})]}),(0,B.jsx)(Yr,{apps:a,commandConnection:d,onNavigate:r,preview:i}),(0,B.jsxs)(`section`,{className:`core-integrations`,children:[(0,B.jsxs)(`div`,{className:`core-panel-heading`,children:[(0,B.jsx)(`h2`,{children:`Integration fabric`}),(0,B.jsxs)(`button`,{type:`button`,onClick:()=>r(`Integration Operations`),className:`core-inline-link`,children:[`View integration operations `,(0,B.jsx)(Hn,{size:14})]})]}),(0,B.jsx)(`div`,{className:`core-integration-pills`,children:ni.map(e=>{let t=i?{label:`Integration layer`,kind:`muted`}:S(e);return(0,B.jsxs)(`div`,{className:`core-integration-chip`,children:[(0,B.jsx)(`span`,{className:`core-integration-symbol`,children:e.charAt(0)}),(0,B.jsx)(`span`,{children:e}),(0,B.jsx)(`span`,{className:t.kind===`good`?`core-text-good`:`core-integration-notice`,children:t.label})]},e)})})]}),(0,B.jsxs)(`div`,{className:`core-bottom-stats`,children:[(0,B.jsxs)(`div`,{className:`core-bottom-label`,children:[(0,B.jsx)(Br,{size:20}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`strong`,{children:`Core Overview`}),(0,B.jsx)(`small`,{children:i?`System architecture`:`Verified records, not demo values`})]})]}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`strong`,{children:i?`—`:ri(a.length)}),(0,B.jsx)(`small`,{children:i?`Product registry`:`Registered apps`})]}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`strong`,{children:i?`—`:ri(g)}),(0,B.jsx)(`small`,{children:i?`Signed checks`:`Recent signed checks (2h)`})]}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`strong`,{children:i?`—`:ri(y)}),(0,B.jsx)(`small`,{children:`Verified integration edges`})]}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`strong`,{children:i?`—`:ri(c.length)}),(0,B.jsx)(`small`,{children:`Usage records loaded`})]})]}),(0,B.jsxs)(`p`,{className:`core-data-disclaimer`,children:[(0,B.jsx)(Zn,{size:13}),i?`Architecture view only. Product connectivity, usage and verified health require an authorized Rosie Core session.`:`Data displays up to 100 records per entity. Recent signed checks use a 2-hour evidence window; older registry receipts can also appear green. Neither establishes continuous uptime, customer entitlements, billing or production release.`]})]})}var li=[{label:`Home`,tab:`Overview`,Icon:hr,children:[`Overview`,`Platform Health`]},{label:`Marketplace`,tab:`Marketplace`,Icon:Ir,children:[]},{label:`Connected Future`,tab:`Connected Future`,Icon:Tr,children:[`Rosie Mode`]},{label:`Architecture`,tab:`System Architecture`,Icon:wr,children:[]},{label:`Hardware`,tab:`Hardware`,Icon:jr,children:[],adminOnly:!0},{label:`My products`,tab:`Applications`,Icon:Kn,children:[`Applications`,`TesterIQ`,`Shared Services`,`Integration Hub`,`Integration Operations`,`System Architecture`]},{label:`Product Bible`,tab:`Product Bible`,Icon:Gn,children:[`Product Bible`,`Documentation Center`]},{label:`Organization`,tab:`Organization`,Icon:Jn,children:[`Organization`,`Seat Privacy Standard`,`Encrypted Data`,`Growth Intelligence`,`Engagement`]},{label:`Billing & contracts`,tab:`Billing & Revenue`,Icon:rr,children:[`Billing & Revenue`,`Subscription & Credits`,`AI Credits`,`Credit Economics`,`Treasury & Profit Protection`]},{label:`Master Subscriptions`,tab:`Master Subscriptions`,Icon:Or,children:[],adminOnly:!0},{label:`Branding`,tab:`Brand Studio`,Icon:Er,children:[`Brand Studio`,`Rosie UI Kit`]},{label:`Administration`,tab:`Launch Readiness`,Icon:Mr,children:[`Launch Readiness`,`Customer Support`,`Agent Gateway`,`Live Intelligence`,`Interaction Intelligence`,`Marketing`,`Integration Guide`,`What’s Rosie Core`]}];function ui({tab:e,onChange:t,logout:n,publicMode:r=!1}){let[i,a]=(0,_.useState)(null),o=t=>t.tab===e||t.children.includes(e),s=e=>{if(e===`Marketplace`){window.location.assign(`/marketplace`);return}if(e===`Rosie UI Kit`){window.location.assign(`/ui-kit`);return}if(r){if(e===`Overview`){window.location.assign(`/`);return}window.location.assign(`/admin/login?returnTo=%2Fdashboard`);return}if(e===`TesterIQ`){window.location.assign(`/engineering/testeriq`);return}if(e===`Master Subscriptions`){window.location.assign(`/master-subscriptions`);return}if(e===`Hardware`){window.location.assign(`/hardware`);return}if(e===`System Architecture`){window.location.assign(`/architecture`);return}t(e)};return(0,B.jsxs)(`aside`,{className:`core-sidebar hidden md:flex fixed inset-y-0 left-0 w-64 flex-col z-20`,children:[(0,B.jsxs)(`div`,{className:`core-brand`,children:[(0,B.jsx)(`span`,{className:`core-brand-mark`,"aria-hidden":`true`,children:`R`}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`div`,{className:`core-brand-title`,children:`Rosie Core`}),(0,B.jsx)(`div`,{className:`core-brand-sub`,children:`Enterprise Platform`})]})]}),(0,B.jsx)(`nav`,{"aria-label":`Rosie Core primary navigation`,className:`core-nav`,children:li.filter(e=>!r||!e.adminOnly).map(t=>(0,B.jsxs)(`div`,{className:`core-nav-group`,children:[(0,B.jsxs)(`div`,{className:`core-nav-row`,children:[(0,B.jsxs)(`button`,{type:`button`,className:`core-nav-main`,onClick:()=>{s(t.tab),a(t.label===`Home`?null:t.label)},"aria-current":o(t)?`page`:void 0,children:[(0,B.jsx)(t.Icon,{size:17,"aria-hidden":`true`}),(0,B.jsx)(`span`,{className:`flex-1`,children:t.label})]}),t.children.length>0&&(0,B.jsx)(`button`,{type:`button`,"aria-label":i===t.label?`Collapse `+t.label:`Expand `+t.label,"aria-expanded":i===t.label,onClick:()=>a(e=>e===t.label?null:t.label),className:`core-nav-toggle`,children:i===t.label?(0,B.jsx)(Yn,{size:15}):(0,B.jsx)(Xn,{size:15})})]}),i===t.label&&t.children.length>0&&(0,B.jsx)(`div`,{className:`core-nav-sub`,children:t.children.map(t=>(0,B.jsx)(`button`,{type:`button`,onClick:()=>s(t),"aria-current":e===t?`page`:void 0,children:t},t))})]},t.label))}),(0,B.jsxs)(`div`,{className:`core-sidebar-foot`,children:[(0,B.jsx)(`div`,{children:r?`Rosie ecosystem · unified Core`:`Core administrator · Restricted access`}),r?(0,B.jsxs)(`a`,{href:`/admin/login?returnTo=%2Fdashboard`,className:`core-public-auth-link`,children:[`Open secure Rosie Core `,(0,B.jsx)(Xn,{size:14})]}):(0,B.jsxs)(`button`,{type:`button`,onClick:()=>n(!0),children:[(0,B.jsx)(xr,{size:14}),` Sign out / switch account`]})]})]})}function di({tab:e,onChange:t,publicMode:n=!1}){return(0,B.jsxs)(`div`,{className:`flex md:hidden items-center gap-3 px-4 pb-3`,children:[(0,B.jsx)(`label`,{htmlFor:`core-mobile-section`,className:`shrink-0 text-xs text-[#d0bcd9]`,children:`Menu`}),(0,B.jsx)(`select`,{id:`core-mobile-section`,"aria-label":`Rosie Core section`,value:e,onChange:e=>{e.target.value===`Marketplace`?window.location.assign(`/marketplace`):e.target.value===`Rosie UI Kit`?window.location.assign(`/ui-kit`):n&&e.target.value!==`Overview`?window.location.assign(`/admin/login?returnTo=%2Fdashboard`):e.target.value===`TesterIQ`?window.location.assign(`/engineering/testeriq`):e.target.value===`Master Subscriptions`?window.location.assign(`/master-subscriptions`):e.target.value===`Hardware`?window.location.assign(`/hardware`):e.target.value===`System Architecture`?window.location.assign(`/architecture`):t(e.target.value)},className:`core-mobile-picker min-w-0 flex-1 rounded-lg px-3 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9ad69]`,children:li.filter(e=>!n||!e.adminOnly).map(e=>(0,B.jsxs)(`optgroup`,{label:e.label,children:[(0,B.jsx)(`option`,{value:e.tab,children:e.label}),e.children.filter(t=>t!==e.tab).map(e=>(0,B.jsx)(`option`,{value:e,children:e},e))]},e.label))})]})}function fi({internalSession:e,coreSession:t,onStatus:n=()=>{},className:r=``}){let[i,a]=(0,_.useState)(!1);return(0,B.jsx)(`button`,{type:`button`,onClick:async()=>{if(!i){a(!0);try{n(`Building backup…`,!1);let[{default:r},i]=await Promise.all([S(()=>import(`./backup-BpPVwqCq.js`),[]),S(()=>import(`./backup-BpPVwqCq.js`),[])]),a=await r({internalSession:e,coreSession:t,onProgress:e=>n(e,!1)}),o=await i.buildBackupArchive(a,e=>n(e,!1));i.downloadArchive(o,i.archiveName(a.generatedAt));let s=o.warnings||[],c=o.missing_required||[];n(o.complete===!1?`Backup downloaded but NOT complete: ${c.length} required part(s) missing (${c.slice(0,3).join(`, `)}). Open COMPLETENESS.md.`:s.length?`Backup downloaded with ${s.length} warning(s): ${s[0]}`:`Backup downloaded.`,!1)}catch(e){n(e?.message||`Backup failed`,!0)}finally{a(!1)}}},disabled:i,title:`Download one ZIP with the source, schemas, records, build output and platform facts`,className:`${r} disabled:opacity-60`,children:i?(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(vr,{size:15,className:`animate-spin`,"aria-hidden":`true`}),` Building backup…`]}):(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(ar,{size:15,"aria-hidden":`true`}),` Internal backup`]})})}function pi(){_.useEffect(()=>{document.title=`Rosie Core | Enterprise Command Center`},[]);let e=()=>window.location.assign(`/login`),[t,n]=_.useState(null);return(0,B.jsxs)(`div`,{className:`core-shell core-public-shell min-h-screen flex`,children:[(0,B.jsx)(ui,{publicMode:!0,tab:`Overview`,onChange:e,logout:e}),(0,B.jsxs)(`main`,{className:`md:ml-64 w-full min-w-0`,children:[(0,B.jsxs)(`header`,{className:`core-topbar sticky top-0 z-10`,children:[(0,B.jsxs)(`div`,{className:`px-5 md:px-7 py-3 flex items-center justify-between gap-3`,children:[(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`div`,{className:`core-topbar-eyebrow`,children:`ROSIE AI SYSTEMS / CENTRAL PLATFORM`}),(0,B.jsx)(`div`,{className:`core-topbar-title text-sm mt-1`,children:`Rosie Core · Enterprise Operations`})]}),(0,B.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,B.jsxs)(R,{to:`/marketplace`,className:`core-action-btn hidden sm:inline-flex`,children:[`Marketplace `,(0,B.jsx)(Hn,{size:14})]}),(0,B.jsxs)(R,{to:`/api-store`,className:`core-action-btn hidden sm:inline-flex`,children:[`API Store `,(0,B.jsx)(Hn,{size:14})]}),(0,B.jsx)(fi,{className:`core-action-btn`,onStatus:(e,t)=>n({message:e,isError:t})}),(0,B.jsxs)(R,{to:`/login`,className:`core-public-gold-btn`,children:[(0,B.jsx)(br,{size:15}),` Open Rosie Core`]})]})]}),(0,B.jsx)(di,{publicMode:!0,tab:`Overview`,onChange:e})]}),(0,B.jsxs)(`div`,{className:`core-public-main max-w-[1640px] mx-auto px-5 md:px-7 py-6`,children:[t&&(0,B.jsx)(`p`,{role:`status`,className:`mb-4 text-sm `+(t.isError?`text-red-400`:`text-slate-400`),children:t.message}),(0,B.jsx)(ci,{preview:!0,data:null,busy:!1,error:null,onNavigate:e}),(0,B.jsx)(`footer`,{className:`mt-6 border-t border-white/10`,children:(0,B.jsxs)(`nav`,{"aria-label":`Legal`,className:`flex flex-wrap gap-x-6`,children:[(0,B.jsx)(R,{to:`/privacy`,className:`core-public-auth-link`,children:`Privacy Policy`}),(0,B.jsx)(R,{to:`/terms`,className:`core-public-auth-link`,children:`Terms of Service`})]})})]})]})]})}var mi=`https://rosieai.tech`,hi=[{name:`Rosie Core`,icon:_r,tone:`gold`,description:`Central marketplace, service access, account operations and usage oversight.`,link:`https://rosieai.tech/rosie-core`},{name:`Voice IQ`,icon:Un,tone:`purple`,description:`AI voice services, conversation intelligence and automated workflows.`,link:`https://rosieai.tech/products/voice-iq`},{name:`Email IQ`,icon:Sr,tone:`blue`,description:`Email campaigns, engagement analytics and AI design workflows.`,link:`https://rosieai.tech/products/email-iq`},{name:`InsureIQ`,icon:Nr,tone:`copper`,description:`Insurance agency intelligence, product knowledge and agent assistance.`,link:`https://rosieai.tech/products/insureiq`},{name:`Settlement IQ`,icon:_r,tone:`violet`,description:`Debt sales call intelligence, coaching, CRM and follow-up workflows.`,link:`https://rosieai.tech/products/settlement-iq`},{name:`Direct D`,icon:cr,tone:`indigo`,description:`Issuer-managed Reg D websites, investor portals and communications.`,link:`https://rosieai.tech/direct-d`},{name:`CRM Plugins · Zoho`,icon:Dr,tone:`teal`,description:`Installable, organization-approved intelligence and workflows for Zoho.`,link:`https://rosieai.tech/products/crm-zoho`},{name:`CRM Plugins · Salesforce`,icon:tr,tone:`blue`,description:`Salesforce-native AI assistance, CRM insights and scoped automation.`,link:`https://rosieai.tech/products/crm-salesforce`},{name:`Rosie War Room`,icon:Lr,tone:`purple`,description:`Multi-agent collaboration, handoffs and shared authorized knowledge.`,link:`https://rosieai.tech/products/war-room`},{name:`BOB Training Intelligence`,icon:dr,tone:`amber`,description:`Realistic AI practice, scripts and organization-specific learning.`,link:`https://rosieai.tech/bob`},{name:`Probo`,icon:Wn,tone:`violet`,description:`Control monitoring, evidence workflows and independent-audit preparation.`,link:`https://rosieai.tech/products/probo`}],gi=[{name:`Shared identity`,icon:gr,copy:`Product-scoped authentication and intended SSO contracts.`},{name:`Contracts`,icon:sr,copy:`Documented product access and service terms.`},{name:`Billing`,icon:Fr,copy:`Central source for subscription and usage reconciliation.`},{name:`AI credits`,icon:nr,copy:`Metered credits across authorized services.`},{name:`Entitlements`,icon:_r,copy:`Role and product-specific access governance.`},{name:`Integrations`,icon:Dr,copy:`Scoped provider connections and signed events.`},{name:`Organization access`,icon:Lr,copy:`Permissions and separation per customer workspace.`}];function _i({big:e=!1}){return(0,B.jsx)(`span`,{className:`cmp-logo `+(e?`cmp-logo-big`:``),"aria-hidden":`true`,children:`R`})}function vi({product:e}){let t=e.icon;return(0,B.jsx)(`span`,{className:`cmp-product-icon cmp-tone-`+e.tone,children:(0,B.jsx)(t,{size:22})})}function yi(){return(0,B.jsxs)(`figure`,{className:`cmp-hero-visual`,children:[(0,B.jsx)(`img`,{className:`cmp-hero-image`,src:`/exact-brand/Rosie_Core_Command_Center__2_.png`,alt:`Rosie Core Command Center concept illustration showing connected products, shared identity, AI credits, billing and integration orchestration`,width:`1672`,height:`941`,fetchPriority:`high`}),(0,B.jsx)(`figcaption`,{children:`Command Center concept · illustrative metrics and connection states`})]})}function bi({product:e}){return(0,B.jsxs)(`a`,{className:`cmp-product-card`,href:e.link,children:[(0,B.jsx)(vi,{product:e}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`b`,{children:e.name}),(0,B.jsx)(`p`,{children:e.description})]}),(0,B.jsx)(Hn,{size:17})]})}function xi(){_.useEffect(()=>{document.title=`Rosie Core | Enterprise Product Marketplace & Account Hub`;let e=document.head.querySelector(`meta[name="description"]`);e||(e=document.createElement(`meta`),e.setAttribute(`name`,`description`),document.head.appendChild(e)),e.setAttribute(`content`,`Discover the Rosie AI product suite in Rosie Core: enterprise marketplace, secure service identity, product integration contracts, governed usage, and shared AI credits.`)},[]);let[e,t]=_.useState(!1);return(0,B.jsxs)(`div`,{className:`cmp-page`,children:[(0,B.jsx)(`header`,{className:`cmp-site-header`,children:(0,B.jsxs)(`div`,{className:`cmp-wrap cmp-header-in`,children:[(0,B.jsxs)(R,{to:`/`,className:`cmp-wordmark`,children:[(0,B.jsx)(_i,{}),(0,B.jsx)(`b`,{children:`Rosie Core`})]}),(0,B.jsxs)(`nav`,{"aria-label":`Core public navigation`,className:e?`cmp-nav open`:`cmp-nav`,children:[(0,B.jsx)(`a`,{href:`#marketplace`,onClick:()=>t(!1),children:`Marketplace`}),(0,B.jsx)(`a`,{href:`#products`,onClick:()=>t(!1),children:`Products`}),(0,B.jsx)(R,{to:`/api-store`,onClick:()=>t(!1),children:`API Store`}),(0,B.jsx)(`a`,{href:`#account`,onClick:()=>t(!1),children:`Solutions`}),(0,B.jsx)(`a`,{href:`#onboarding`,onClick:()=>t(!1),children:`Resources`}),(0,B.jsx)(R,{to:`/dashboard`,onClick:()=>t(!1),children:`Administration`}),(0,B.jsx)(`a`,{href:`https://rosieai.tech/security`,children:`Support`})]}),(0,B.jsxs)(`div`,{className:`cmp-header-actions`,children:[(0,B.jsx)(R,{to:`/login`,className:`cmp-button cmp-outline`,children:`Log in`}),(0,B.jsx)(`a`,{href:`#marketplace`,className:`cmp-button cmp-gold`,children:`Enter marketplace`})]}),(0,B.jsx)(`button`,{type:`button`,className:`cmp-mobile-menu`,onClick:()=>t(e=>!e),"aria-label":`Toggle navigation`,"aria-expanded":e,children:(0,B.jsx)(Cr,{size:22})})]})}),(0,B.jsx)(`section`,{className:`cmp-hero`,children:(0,B.jsxs)(`div`,{className:`cmp-wrap cmp-hero-grid`,children:[(0,B.jsxs)(`div`,{className:`cmp-hero-copy`,children:[(0,B.jsx)(`span`,{className:`cmp-eyebrow`,children:`THE ROSIE ECOSYSTEM HUB`}),(0,B.jsxs)(`h1`,{children:[`Rosie Core — the central hub for the entire `,(0,B.jsx)(`em`,{children:`Rosie ecosystem.`})]}),(0,B.jsx)(`p`,{children:`The product marketplace, integration contract hub and account management foundation for Rosie applications—discover what your organization needs and how products are designed to connect.`}),(0,B.jsxs)(`div`,{className:`cmp-actions`,children:[(0,B.jsxs)(`a`,{href:`#marketplace`,className:`cmp-button cmp-gold`,children:[`Enter marketplace `,(0,B.jsx)(Vn,{size:15})]}),(0,B.jsx)(`a`,{href:`#products`,className:`cmp-button cmp-outline`,children:`Explore products`}),(0,B.jsx)(R,{to:`/login`,className:`cmp-button cmp-outline`,children:`Log in`})]}),(0,B.jsx)(`div`,{className:`cmp-hero-points`,children:[`Discover and compare products`,`Shared account standards`,`Governed service integration`].map(e=>(0,B.jsxs)(`span`,{children:[(0,B.jsx)(Qn,{size:14}),e]},e))})]}),(0,B.jsx)(yi,{})]})}),(0,B.jsx)(`section`,{className:`cmp-positioning`,id:`marketplace`,children:(0,B.jsxs)(`div`,{className:`cmp-wrap cmp-position-grid`,children:[(0,B.jsx)(`div`,{className:`cmp-big-mark`,children:(0,B.jsx)(_i,{big:!0})}),(0,B.jsxs)(`div`,{className:`cmp-position-copy`,children:[(0,B.jsx)(`span`,{className:`cmp-eyebrow`,children:`ROSIE CORE`}),(0,B.jsx)(`h2`,{children:`The marketplace & account hub.`}),(0,B.jsx)(`p`,{children:`One place to explore the product suite, understand shared services and begin a guided onboarding conversation. Customer-wide SSO and financial activation remain subject to product readiness approval.`})]}),(0,B.jsx)(`div`,{className:`cmp-position-features`,children:[[Fr,`Marketplace`,`Discover the product family`],[_r,`Account hub`,`Organization-scoped identity`],[kr,`Launch point`,`Connect approved workspaces`],[Nr,`Enterprise controls`,`Clear security boundaries`]].map(([e,t,n])=>(0,B.jsxs)(`div`,{children:[(0,B.jsx)(e,{size:24}),(0,B.jsx)(`b`,{children:t}),(0,B.jsx)(`small`,{children:n})]},t))})]})}),(0,B.jsx)(`section`,{className:`cmp-marketplace`,id:`products`,children:(0,B.jsxs)(`div`,{className:`cmp-wrap`,children:[(0,B.jsx)(`span`,{className:`cmp-eyebrow`,children:`THE ROSIE MARKETPLACE`}),(0,B.jsxs)(`div`,{className:`cmp-section-heading`,children:[(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`h2`,{children:`Explore the Rosie product suite.`}),(0,B.jsx)(`p`,{children:`A growing family of purpose-built, AI-powered products for enterprise teams.`})]}),(0,B.jsxs)(`a`,{href:`https://rosieai.tech/products`,children:[`Full product catalog `,(0,B.jsx)(Hn,{size:15})]})]}),(0,B.jsx)(`div`,{className:`cmp-product-grid`,children:hi.map(e=>(0,B.jsx)(bi,{product:e},e.name))}),(0,B.jsx)(`p`,{className:`cmp-marketplace-note`,children:`Discovery is available now. Deployment, paid checkout, unified customer login and product entitlements require separate verification and approval for each service.`})]})}),(0,B.jsx)(`section`,{className:`cmp-account`,id:`account`,children:(0,B.jsxs)(`div`,{className:`cmp-wrap cmp-account-layout`,children:[(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`span`,{className:`cmp-eyebrow`,children:`ONE ACCOUNT. PURPOSE-BUILT PRODUCTS.`}),(0,B.jsx)(`h2`,{children:`A unified enterprise account architecture.`}),(0,B.jsx)(`p`,{children:`Rosie Core establishes standards for identity, organization mapping, service contracts and accounting without becoming a warehouse of each product's private customer records.`})]}),(0,B.jsx)(`div`,{className:`cmp-account-items`,children:gi.map(({name:e,icon:t,copy:n})=>(0,B.jsxs)(`article`,{children:[(0,B.jsx)(t,{size:25}),(0,B.jsx)(`b`,{children:e}),(0,B.jsx)(`small`,{children:n})]},e))})]})}),(0,B.jsx)(`section`,{className:`cmp-onboarding`,id:`onboarding`,children:(0,B.jsxs)(`div`,{className:`cmp-wrap cmp-onboard-layout`,children:[(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`span`,{className:`cmp-eyebrow`,children:`GET STARTED`}),(0,B.jsx)(`h2`,{children:`A simple, guided onboarding experience.`}),(0,B.jsx)(`p`,{children:`From product discovery to a secure organization workspace—each step is scoped and approved.`})]}),(0,B.jsx)(`div`,{className:`cmp-step-grid`,children:[[Fr,`01`,`Choose products`,`Find the right Rosie applications.`],[Dr,`02`,`Plan integrations`,`Review provider scopes and contracts.`],[Lr,`03`,`Assign roles`,`Confirm organization and seat permissions.`],[kr,`04`,`Launch workspace`,`Activate only when readiness gates pass.`]].map(([e,t,n,r])=>(0,B.jsxs)(`div`,{children:[(0,B.jsx)(e,{size:26}),(0,B.jsx)(`small`,{children:t}),(0,B.jsx)(`b`,{children:n}),(0,B.jsx)(`p`,{children:r})]},t))})]})}),(0,B.jsx)(`section`,{className:`cmp-governance`,id:`governance`,children:(0,B.jsxs)(`div`,{className:`cmp-wrap cmp-governance-layout`,children:[(0,B.jsx)(`div`,{className:`cmp-shield-art`,children:(0,B.jsx)(Nr,{size:86})}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`span`,{className:`cmp-eyebrow`,children:`ENTERPRISE ADMINISTRATION`}),(0,B.jsx)(`h2`,{children:`Enterprise-grade administration and cross-product governance.`}),(0,B.jsx)(`p`,{children:`Shared standards help organizations review product access, service identities and usage. Privileged Core administration is deliberately restricted to authorized operators.`})]}),(0,B.jsx)(`div`,{className:`cmp-governance-points`,children:[`Central user and service access`,`Organization and team mapping`,`Usage and credit accountability`,`Product entitlements and policy controls`,`Signed events and evidence review`,`Readiness gates before activation`].map(e=>(0,B.jsxs)(`div`,{children:[(0,B.jsx)(Qn,{size:16}),e]},e))})]})}),(0,B.jsx)(`section`,{className:`cmp-cta`,children:(0,B.jsxs)(`div`,{className:`cmp-wrap`,children:[(0,B.jsx)(`h2`,{children:`Enter Rosie Core — your marketplace and account hub.`}),(0,B.jsx)(`p`,{children:`Discover products and explore how the Rosie ecosystem fits your organization.`}),(0,B.jsxs)(`div`,{className:`cmp-actions`,children:[(0,B.jsxs)(`a`,{href:`#products`,className:`cmp-button cmp-gold`,children:[`Enter marketplace `,(0,B.jsx)(Vn,{size:16})]}),(0,B.jsx)(`a`,{href:`https://rosieai.tech/products`,className:`cmp-button cmp-outline`,children:`View products`}),(0,B.jsx)(R,{to:`/admin/login`,className:`cmp-button cmp-outline`,children:`Administrator login`})]})]})}),(0,B.jsx)(`footer`,{className:`cmp-footer`,children:(0,B.jsxs)(`div`,{className:`cmp-wrap cmp-footer-inner`,children:[(0,B.jsxs)(`div`,{className:`cmp-wordmark`,children:[(0,B.jsx)(_i,{}),(0,B.jsx)(`b`,{children:`Rosie Core`})]}),(0,B.jsx)(`p`,{children:`Rosie AI's product marketplace and central service architecture.`}),(0,B.jsx)(`a`,{href:mi,children:`Rosie AI corporate site`}),(0,B.jsx)(`a`,{href:`https://rosieai.tech/security`,children:`Security & Trust`})]})})]})}var Si={key:`emailiq-sandbox`,name:`Email IQ integration sandbox`,product:`Email IQ`,status:`Sandbox`,version:`rosie.core.emailiq.integration.v1`,description:`Test template discovery, simulated delivery outcomes, and Core usage receipts with synthetic fixtures.`,operations:[{name:`get_capabilities`,scope:`integration:read`,description:`List operations enabled for your installation.`},{name:`list_templates`,scope:`templates:read`,description:`List synthetic template fixtures.`},{name:`simulate_email`,scope:`emails:simulate`,description:`Simulate delivered, bounced, or suppressed outcomes.`},{name:`get_receipt`,scope:`emails:simulate`,description:`Read a receipt from your own installation.`},{name:`get_engagement_evidence`,scope:`engagement:read`,description:`Read synthetic delivery evidence from an existing receipt.`},{name:`get_usage_summary`,scope:`usage:read`,description:`Read test-unit balances and synthetic outcomes for your installation.`}]},Ci=(e,t,n)=>({key:e,name:t,product:`Email IQ`,status:`Planned`,description:n}),wi=[Si,{...Ci(`email-send`,`Email Send API`,`Submit approved transactional email, schedule or cancel pending jobs, and read delivery status.`),reference:`#transactional-send-guide`},{...Ci(`templates`,`Templates API`,`Read approved templates, render scoped variables, and submit drafts for review.`),reference:`#approved-templates-guide`},Ci(`engagement`,`Engagement API`,`Read scoped engagement evidence and receive signed webhook events.`),Ci(`contacts-consent`,`Contacts & Consent API`,`Manage authorized contact references, consent, and suppression.`),Ci(`campaigns`,`Campaign API`,`Draft campaigns, preview audiences, request approval, schedule, and report outcomes.`),Ci(`studio-ai`,`Studio AI API`,`Generate or revise drafts using approved models and metered usage.`),Ci(`media-analytics`,`Media & Analytics API`,`Read scoped media metadata and aggregate engagement reporting.`),{key:`voice-iq-conversations`,name:`Voice IQ Conversations API`,product:`Voice IQ`,status:`Planned`,description:`Proposed secure APIs for AI voice sessions, call routing, synthetic voices, transcripts and usage evidence.`},{key:`voice-iq-telephony`,name:`Voice IQ Telephony API`,product:`Voice IQ`,status:`Planned`,description:`Proposed tenant-scoped telephone numbers, provider connections, and call workflows.`},{key:`call-intelligence-qa`,name:`Call Intelligence Live Q&A API`,product:`Call Intelligence`,status:`Planned`,description:`Proposed tenant-isolated knowledge-grounded answers during authorized conversations.`},{key:`call-intelligence-coach`,name:`Call Intelligence Coach & Intent API`,product:`Call Intelligence`,status:`Planned`,description:`Proposed live coaching, post-call intent analysis, and usage attribution contracts.`},{key:`bob-training`,name:`BOB Training API`,product:`BOB Training Intelligence`,status:`Planned`,description:`Proposed AI training simulations, scenarios, session evidence and evaluation interfaces.`},{key:`core-entitlements`,name:`Rosie Core Entitlements API`,product:`Rosie Core`,status:`Planned`,description:`Proposed scoped customer, workspace, seat and product entitlement verification.`},{key:`core-credits`,name:`Rosie Core Credits & Usage API`,product:`Rosie Core`,status:`Planned`,description:`Proposed authorized usage reporting and reconciled AI credits. Financial settlement is not generally available.`},{key:`insure-iq-leads`,name:`InsureIQ Lead Vault API`,product:`InsureIQ`,status:`Planned`,description:`Proposed insurance lead intake, validation and assignment with organizational controls.`},{key:`settlement-iq-intelligence`,name:`Settlement IQ Call Intelligence API`,product:`Settlement IQ`,status:`Planned`,description:`Proposed coaching, sales objection intelligence and compliance-oriented call workflows.`},{key:`meeting-iq`,name:`Meeting IQ & Interview IQ API`,product:`Meeting IQ`,status:`Planned`,description:`Proposed meeting intelligence and structured interview analysis integrations.`},{key:`crm-connectors`,name:`CRM Plugins API`,product:`CRM Plugins`,status:`Planned`,description:`Proposed scoped Zoho and Salesforce connectivity, events and CRM enrichment contracts.`},{key:`reception-iq`,name:`Reception IQ API`,product:`Reception IQ`,status:`Planned`,description:`Proposed configurable AI receptionist interactions, service requests and appointment handoffs.`}],Ti=[`All`,...new Set(wi.map(e=>e.product))];function Ei(e,t,n=`All`){let r=e.trim().toLowerCase().split(/\s+/).filter(Boolean);return wi.filter(e=>{let i=e.operations?.flatMap(({name:e,scope:t})=>[e,t])??[],a=[e.name,e.product,e.description,e.status,e.version,...i].join(` `).toLowerCase();return(t===`All`||e.status===t)&&(n===`All`||e.product===n)&&r.every(e=>a.includes(e))})}var Di=`const contract = 'rosie.core.emailiq.integration.v1';
const coreEndpoint = 'https://core.rosieai.tech/functions/coreEmailIqApiV1';
const encoder = new TextEncoder();

function client({ endpoint = coreEndpoint, request = globalThis.fetch, prepare }) {
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new TypeError('Use an HTTPS Rosie Core endpoint');
  }
  async function run(payload) {
    const { body, headers } = await prepare(payload);
    const response = await request(url.href, {
      method: 'POST', headers: { 'content-type': 'application/json', ...headers },
      body, redirect: 'error', signal: AbortSignal.timeout(15_000),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.contract !== contract || result.environment !== 'sandbox' ||
        result.live_execution !== false || result.billing_authorized !== false ||
        result.synthetic_only !== true || result.real_sends !== false) {
      const code = result?.contract === contract ? result.error?.code : undefined;
      throw Object.assign(new Error(code ?? 'invalid_core_emailiq_response'), { code, status: response.status });
    }
    return result;
  }
  return {
    capabilities: () => run({ operation: 'get_capabilities' }),
    listTemplates: ({ limit, offset } = {}) => run({ operation: 'list_templates', limit, offset }),
    simulateEmail: ({ templateId, scenario, idempotencyKey }) => {
      if (typeof idempotencyKey !== 'string' || !/^[A-Za-z0-9_-]{16,100}$/.test(idempotencyKey)) {
        throw new TypeError('Provide a stable idempotency key');
      }
      return run({ operation: 'simulate_email', template_id: templateId, scenario, idempotency_key: idempotencyKey });
    },
    getReceipt: (receiptId) => run({ operation: 'get_receipt', receipt_id: receiptId }),
    engagementEvidence: (receiptId) => run({ operation: 'get_engagement_evidence', receipt_id: receiptId }),
    usageSummary: () => run({ operation: 'get_usage_summary' }),
  };
}

/** For an authorized third-party server (per-install hashed credential). */
export function createEmailIqClient({ endpoint, token, fetch }) {
  if (typeof token !== 'string' || !/^reiq_[a-z0-9]{8,40}\\.[A-Za-z0-9_-]{43}$/.test(token)) {
    throw new TypeError('A Rosie Core Email IQ integration token is required');
  }
  return client({ endpoint, request: fetch, prepare: (payload) => ({
    body: JSON.stringify(payload), headers: { 'x-emailiq-integration-token': token },
  }) });
}

/** For an existing Rosie software integration sandbox. */
export function createRosieEmailIqConnector({ endpoint, appKey, appId, serviceSecret, resolveSourceTenantId, fetch }) {
  if (typeof resolveSourceTenantId !== 'function') throw new TypeError('A server-side tenant resolver is required');
  return createSignedRosieConnector({ endpoint, appKey, appId, serviceSecret, fetch, authorize: async () => {
    const tenantId = await resolveSourceTenantId();
    if (typeof tenantId !== 'string' || !/^[a-f0-9]{24}$/.test(tenantId)) {
      throw new TypeError('A verified source tenant is required');
    }
    return { source_tenant_id: tenantId };
  } });
}

function createSignedRosieConnector({ endpoint, appKey, appId, serviceSecret, authorize, fetch }) {
  if (!/^[a-z][a-z0-9]{2,30}$/.test(appKey ?? '') || !/^[a-f0-9]{24}$/.test(appId ?? '') ||
      typeof serviceSecret !== 'string' || serviceSecret.length < 32) {
    throw new TypeError('Provide the registered app identity and staging key');
  }
  return client({ endpoint, request: fetch, prepare: async (payload) => {
    const authority = await authorize();
    const timestamp = String(Math.floor(Date.now() / 1000));
    const body = JSON.stringify({ ...payload, ...authority });
    const key = await crypto.subtle.importKey('raw', encoder.encode(serviceSecret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const data = encoder.encode([contract, 'staging', appKey, appId, timestamp, body].join('\\n'));
    const proof = Array.from(new Uint8Array(await crypto.subtle.sign('HMAC', key, data)),
      (byte) => byte.toString(16).padStart(2, '0')).join('');
    return { body, headers: {
      'x-rosie-emailiq-app': appKey, 'x-rosie-emailiq-app-id': appId,
      'x-rosie-emailiq-timestamp': timestamp, 'x-rosie-emailiq-signature': proof,
    } };
  } });
}
/** Owner-approved native host server. Resolve the current member for every
 * request. Keep the deployment SHA and HMAC key in trusted host configuration. */
export function createNativeRosieEmailIqConnector({
  endpoint, appKey, appId, sourceCommit, serviceSecret, resolveNativeMember, fetch,
}) {
  if (typeof sourceCommit !== 'string' || !/^[a-f0-9]{40}$/.test(sourceCommit) ||
      typeof resolveNativeMember !== 'function') {
    throw new TypeError('Provide the approved host source commit and current native member resolver');
  }
  return createSignedRosieConnector({endpoint, appKey, appId, serviceSecret, fetch, authorize: async () => {
    const member = await resolveNativeMember();
    if (typeof member?.tenantId !== 'string' || !/^[a-f0-9]{24}$/.test(member.tenantId) ||
        typeof member.userId !== 'string' || !/^[A-Za-z0-9_-]{8,120}$/.test(member.userId)) {
      throw new TypeError('A current native workspace member is required');
    }
    return { request_authority: 'native_member', source_commit: sourceCommit,
      source_tenant_id: member.tenantId, source_user_id: member.userId };
  }});
}

// Same-origin browser bridge for an approved isolated native host.
const operationFields = {
  get_capabilities: [],
  list_templates: ['limit', 'offset'],
  simulate_email: ['template_id', 'scenario', 'idempotency_key'],
  get_receipt: ['receipt_id'],
  get_engagement_evidence: ['receipt_id'],
  get_usage_summary: [],
};
export function createNativeEmailIqBrowserBridge({hostOrigin, resolveNativeMember, ...connectorSettings}) {
  const origin = new URL(hostOrigin);
  if (origin.protocol !== 'https:' || origin.origin !== hostOrigin || typeof resolveNativeMember !== 'function') {
    throw new TypeError('Provide the approved host origin and server-side member resolver');
  }
  return async function handleNativeEmailIq(req) {
    const reply = (data, status = 200) => Response.json(data,
      {status, headers:{'cache-control':'no-store', 'x-content-type-options':'nosniff'}});
    const reject = (code, status) => reply({
      contract, environment: 'sandbox', live_execution: false, billing_authorized: false,
      synthetic_only: true, real_sends: false, error: { code },
    }, status);
    if (req.method !== 'POST') return reject('method_not_allowed',405);
    if (req.headers.get('origin') !== origin.origin) return reject('invalid_origin',403);
    if (req.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return reject('json_required',415);
    }
    let body;
    try {
      const raw = await req.text();
      if (encoder.encode(raw).byteLength > 1024) return reject('invalid_request',400);
      body = JSON.parse(raw);
    } catch { return reject('invalid_request',400); }
    if (!body || typeof body !== 'object' || Array.isArray(body) ||
        typeof body.operation !== 'string' || !Object.hasOwn(operationFields,body.operation) ||
        Object.keys(body).some((field) => field !== 'operation' && !operationFields[body.operation].includes(field))) {
      return reject('invalid_request',400);
    }
    if (body.operation === 'simulate_email' &&
        (typeof body.idempotency_key !== 'string' || !/^[A-Za-z0-9_-]{16,100}$/.test(body.idempotency_key))) {
      return reject('invalid_request',400);
    }
    try {
      const member = await resolveNativeMember(req);
      if (typeof member?.tenantId !== 'string' || !/^[a-f0-9]{24}$/.test(member.tenantId) ||
          typeof member.userId !== 'string' || !/^[A-Za-z0-9_-]{8,120}$/.test(member.userId)) {
        return reject('invalid_credentials',401);
      }
      const api = createNativeRosieEmailIqConnector({...connectorSettings,resolveNativeMember:async()=>member});
      const calls = {
        get_capabilities: () => api.capabilities(),
        list_templates: () => api.listTemplates({limit:body.limit,offset:body.offset}),
        simulate_email: () => api.simulateEmail({templateId:body.template_id,scenario:body.scenario,idempotencyKey:body.idempotency_key}),
        get_receipt: () => api.getReceipt(body.receipt_id),
        get_engagement_evidence: () => api.engagementEvidence(body.receipt_id),
        get_usage_summary: () => api.usageSummary(),
      };
      return reply(await calls[body.operation]());
    } catch (error) {
      const allowed = new Set([
        'invalid_credentials','invalid_request','scope_required','receipt_not_found','idempotency_conflict',
        'sandbox_install_not_funded','sandbox_units_exhausted','sandbox_budget_exhausted','sandbox_unavailable',
      ]);
      return allowed.has(error?.code) && [400,401,402,403,404,409,503].includes(error.status)
        ? reject(error.code,error.status) : reject('sandbox_unavailable',503);
    }
  };
}
`,Oi=`{
  "openapi": "3.1.0",
  "info": {
    "title": "Rosie Core Email IQ integration sandbox",
    "version": "1.0.0",
    "description": "Synthetic fixtures and installation-scoped test-unit receipts. Live provider execution and billing are disabled."
  },
  "servers": [
    {
      "url": "https://core.rosieai.tech"
    }
  ],
  "paths": {
    "/functions/coreEmailIqApiV1": {
      "post": {
        "operationId": "executeEmailIqSandboxOperation",
        "description": "Call from an approved partner server. Request body size is limited to 4096 bytes.",
        "security": [
          {
            "SandboxInstallationToken": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "oneOf": [
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "operation"
                    ],
                    "properties": {
                      "operation": {
                        "type": "string",
                        "const": "get_capabilities"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "operation"
                    ],
                    "properties": {
                      "operation": {
                        "type": "string",
                        "const": "list_templates"
                      },
                      "limit": {
                        "type": "integer",
                        "minimum": 1,
                        "maximum": 50
                      },
                      "offset": {
                        "type": "integer",
                        "minimum": 0,
                        "maximum": 10000
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "operation",
                      "template_id",
                      "scenario",
                      "idempotency_key"
                    ],
                    "properties": {
                      "operation": {
                        "type": "string",
                        "const": "simulate_email"
                      },
                      "template_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      },
                      "scenario": {
                        "type": "string",
                        "enum": [
                          "delivered",
                          "bounced",
                          "suppressed"
                        ]
                      },
                      "idempotency_key": {
                        "type": "string",
                        "pattern": "^[A-Za-z0-9_-]{16,100}$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "operation",
                      "receipt_id"
                    ],
                    "properties": {
                      "operation": {
                        "type": "string",
                        "const": "get_receipt"
                      },
                      "receipt_id": {
                        "type": "string",
                        "format": "uuid"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "description": "Requires engagement:read. Read-only fixture evidence for a receipt in the authenticated installation.",
                    "required": [
                      "operation",
                      "receipt_id"
                    ],
                    "properties": {
                      "operation": {
                        "type": "string",
                        "const": "get_engagement_evidence"
                      },
                      "receipt_id": {
                        "type": "string",
                        "format": "uuid"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "operation"
                    ],
                    "properties": {
                      "operation": {
                        "type": "string",
                        "const": "get_usage_summary"
                      }
                    }
                  }
                ]
              },
              "examples": {
                "scopes": {
                  "value": {
                    "operation": "get_capabilities"
                  }
                },
                "simulate": {
                  "value": {
                    "operation": "simulate_email",
                    "template_id": "00000000000000000000000a",
                    "scenario": "delivered",
                    "idempotency_key": "sample-email-order-001"
                  }
                },
                "evidence": {
                  "value": {
                    "operation": "get_engagement_evidence",
                    "receipt_id": "12345678-9012-4345-8901-123456789012"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Sandbox result. Engagement reads return synthetic evidence from the requested installation receipt.",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/SandboxResponse"
                }
              }
            }
          },
          "400": {
            "description": "Invalid request"
          },
          "401": {
            "description": "Invalid or expired credential"
          },
          "402": {
            "description": "Test allowance or developer monthly test-unit budget exhausted. Errors are sandbox_units_exhausted or sandbox_budget_exhausted."
          },
          "403": {
            "description": "Missing scope or sandbox wallet"
          },
          "404": {
            "description": "Installation receipt unavailable"
          },
          "409": {
            "description": "Idempotency conflict"
          },
          "413": {
            "description": "Request too large"
          },
          "415": {
            "description": "Unsupported request format"
          },
          "503": {
            "description": "Sandbox dependency unavailable"
          }
        }
      }
    }
  },
  "components": {
    "securitySchemes": {
      "SandboxInstallationToken": {
        "type": "apiKey",
        "in": "header",
        "name": "X-EmailIQ-Integration-Token",
        "description": "Expiring server-side credential bound to an approved sandbox installation."
      }
    },
    "schemas": {
      "SandboxResponse": {
        "type": "object",
        "required": [
          "contract",
          "environment",
          "live_execution",
          "billing_authorized",
          "synthetic_only",
          "real_sends"
        ],
        "properties": {
          "contract": {
            "const": "rosie.core.emailiq.integration.v1"
          },
          "environment": {
            "const": "sandbox"
          },
          "live_execution": {
            "const": false
          },
          "billing_authorized": {
            "const": false
          },
          "synthetic_only": {
            "const": true
          },
          "real_sends": {
            "const": false
          },
          "operations": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "templates": {
            "type": "array",
            "items": {
              "type": "object"
            }
          },
          "next_offset": {
            "type": [
              "integer",
              "null"
            ]
          },
          "duplicate": {
            "type": "boolean"
          },
          "simulation": {
            "type": "object"
          },
          "delivery_receipt": {
            "type": "object",
            "properties": {
              "receipt_id": {
                "type": "string",
                "format": "uuid"
              },
              "unit": {
                "const": "sandbox_test_unit"
              },
              "reserved_units": {
                "type": "integer"
              },
              "used_units": {
                "type": "integer"
              },
              "released_units": {
                "type": "integer"
              },
              "remaining_units_after_send": {
                "type": "integer"
              },
              "settled": {
                "const": true
              },
              "billable": {
                "const": false
              }
            }
          },
          "usage": {
            "type": "object",
            "properties": {
              "unit": {
                "const": "sandbox_test_unit"
              },
              "billable": {
                "const": false
              },
              "host_app": {
                "type": "string"
              },
              "available_units": {
                "type": "integer",
                "minimum": 0
              },
              "reserved_units": {
                "type": "integer",
                "minimum": 0
              },
              "used_units": {
                "type": "integer",
                "minimum": 0
              },
              "delivered": {
                "type": "integer",
                "minimum": 0
              },
              "bounced": {
                "type": "integer",
                "minimum": 0
              },
              "suppressed": {
                "type": "integer",
                "minimum": 0
              }
            },
            "required": [
              "unit",
              "billable",
              "host_app",
              "available_units",
              "reserved_units",
              "used_units",
              "delivered",
              "bounced",
              "suppressed"
            ]
          },
          "engagement": {
            "$ref": "#/components/schemas/SandboxEngagementEvidence"
          }
        }
      },
      "SandboxEngagementEvidence": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "receipt_id",
          "provenance",
          "outcome",
          "delivery_events",
          "interaction_evidence",
          "score"
        ],
        "properties": {
          "receipt_id": {
            "type": "string",
            "format": "uuid"
          },
          "provenance": {
            "const": "synthetic_receipt"
          },
          "outcome": {
            "enum": [
              "delivered",
              "bounced",
              "suppressed"
            ]
          },
          "delivery_events": {
            "type": "array",
            "minItems": 1,
            "maxItems": 2,
            "items": {
              "type": "object",
              "additionalProperties": false,
              "required": [
                "sequence",
                "type"
              ],
              "properties": {
                "sequence": {
                  "type": "integer",
                  "minimum": 1,
                  "maximum": 2
                },
                "type": {
                  "enum": [
                    "email.accepted",
                    "email.delivered",
                    "email.bounced",
                    "email.suppressed"
                  ]
                }
              }
            }
          },
          "interaction_evidence": {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "status",
              "reason"
            ],
            "properties": {
              "status": {
                "const": "unavailable"
              },
              "reason": {
                "const": "fixture_has_no_interaction"
              }
            }
          },
          "score": {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "status",
              "reason"
            ],
            "properties": {
              "status": {
                "const": "unavailable"
              },
              "reason": {
                "const": "fixture_has_no_scoring_policy"
              }
            }
          }
        }
      }
    }
  }
}
`,ki=`const contract = 'rosie.core.emailiq.transactional-send.v1';
const path = '/functions/coreEmailIqTransactionalSend';

export function createTransactionalEmailClient({ endpoint, token, fetch: request = globalThis.fetch }) {
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || url.pathname !== path || url.username || url.password || url.search || url.hash ||
      !(/^preview(?:-sandbox)?--6aeabe88ef37542746e10df3--b-[a-f0-9]{7}\\.base44\\.app$/.test(url.hostname) ||
        /^checkpoint--6aeabe88ef37542746e10df3--[a-f0-9]{24}\\.base44\\.app$/.test(url.hostname)) || url.port) {
    throw new TypeError('Use the approved Rosie Core staging endpoint');
  }
  if (typeof token !== 'string' || !/^reiq_mng[0-9a-f]{24}\\.[A-Za-z0-9_-]{43}$/.test(token)) {
    throw new TypeError('An approved managed Core installation token is required');
  }
  async function run(action, data) {
    const response = await request(url.href, {
      method: 'POST', redirect: 'error', cache: 'no-store', credentials: 'omit',
      headers: {'Content-Type':'application/json','X-Data-Env':'dev','X-EmailIQ-Integration-Token':token},
      body: JSON.stringify({...data, action}), signal: AbortSignal.timeout(12000),
    });
    const result = await response.json().catch(() => null);
    const valid = result?.contract === contract && result.environment === 'isolated_staging' &&
      result.billing_authorized === false;
    if (!response.ok || !valid || result.ok !== true || !result.data) {
      const code = valid && typeof result.error?.code === 'string' ? result.error.code : 'transactional_response_unverified';
      throw Object.assign(new Error(code), {code, status:response.status});
    }
    return result.data;
  }
  return {
    send: payload => run('send', payload),
    schedule: payload => run('schedule', payload),
    status: messageId => run('status', {message_id:messageId}),
    evidence: messageId => run('message_evidence', {message_id:messageId}),
    resolveContact: reference => run('resolve', {reference}),
    listMedia: ({limit,cursor}={}) => run('list_media', {limit,cursor}),
    getMedia: assetId => run('get_media', {asset_id:assetId}),
    issueMediaUrl: assetId => run('issue_media_url', {asset_id:assetId}),
    createCampaignDraft: payload => run('create_campaign_draft', payload),
    campaignWorkflow: campaignId => run('campaign_workflow', {campaign_id:campaignId}),
    submitCampaign: (campaignId, expectedUpdatedAt) =>
      run('submit_campaign', {campaign_id:campaignId,expected_updated_at:expectedUpdatedAt}),
    prepareCampaign: campaignId => run('prepare_campaign', {campaign_id:campaignId}),
    campaignSummary: campaignId => run('campaign_summary', {campaign_id:campaignId}),
    verifyAddress: payload => run('verify_address',payload),
    triggerWorkflow: payload => run('trigger_workflow',payload),
    cancel: messageId => run('cancel', {message_id:messageId}),
  };
}
`,Ai=`{
  "openapi": "3.1.0",
  "info": {
    "title": "Rosie Core Email IQ transactional Send API",
    "version": "1.0.0",
    "description": "Requires an approved managed Core developer installation and a separate Email IQ staging grant."
  },
  "paths": {
    "/functions/coreEmailIqTransactionalSend": {
      "post": {
        "operationId": "transactionalEmailRequest",
        "security": [
          {
            "ManagedInstallationToken": []
          },
          {
            "bearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "oneOf": [
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "idempotency_key",
                      "contact_id",
                      "template_id",
                      "template_version",
                      "source_sha256",
                      "sender_identity_id",
                      "consent_class"
                    ],
                    "properties": {
                      "action": {
                        "const": "send"
                      },
                      "idempotency_key": {
                        "type": "string",
                        "pattern": "^[A-Za-z0-9_-]{16,100}$"
                      },
                      "contact_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      },
                      "template_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      },
                      "template_version": {
                        "type": "integer",
                        "minimum": 1,
                        "maximum": 2147483647
                      },
                      "source_sha256": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{64}$"
                      },
                      "sender_identity_id": {
                        "type": "string",
                        "pattern": "^[A-Za-z0-9_.:-]{8,150}$"
                      },
                      "consent_class": {
                        "const": "transactional"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "idempotency_key",
                      "contact_id",
                      "template_id",
                      "template_version",
                      "source_sha256",
                      "sender_identity_id",
                      "consent_class",
                      "scheduled_for"
                    ],
                    "properties": {
                      "action": {
                        "const": "schedule"
                      },
                      "idempotency_key": {
                        "type": "string",
                        "pattern": "^[A-Za-z0-9_-]{16,100}$"
                      },
                      "contact_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      },
                      "template_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      },
                      "template_version": {
                        "type": "integer",
                        "minimum": 1,
                        "maximum": 2147483647
                      },
                      "source_sha256": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{64}$"
                      },
                      "sender_identity_id": {
                        "type": "string",
                        "pattern": "^[A-Za-z0-9_.:-]{8,150}$"
                      },
                      "consent_class": {
                        "const": "transactional"
                      },
                      "scheduled_for": {
                        "type": "string",
                        "format": "date-time",
                        "pattern": "^\\\\d{4}-\\\\d{2}-\\\\d{2}T\\\\d{2}:\\\\d{2}:\\\\d{2}\\\\.\\\\d{3}Z$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "message_id"
                    ],
                    "properties": {
                      "action": {
                        "const": "status"
                      },
                      "message_id": {
                        "type": "string",
                        "format": "uuid",
                        "pattern": "^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "message_id"
                    ],
                    "properties": {
                      "action": {
                        "const": "cancel"
                      },
                      "message_id": {
                        "type": "string",
                        "format": "uuid",
                        "pattern": "^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "message_id"
                    ],
                    "properties": {
                      "action": {
                        "const": "message_evidence"
                      },
                      "message_id": {
                        "type": "string",
                        "format": "uuid",
                        "pattern": "^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "reference"
                    ],
                    "properties": {
                      "action": {
                        "const": "resolve"
                      },
                      "reference": {
                        "type": "string",
                        "format": "uuid",
                        "pattern": "^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "campaign_id"
                    ],
                    "properties": {
                      "action": {
                        "const": "campaign_summary"
                      },
                      "campaign_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "campaign_id"
                    ],
                    "properties": {
                      "action": {
                        "const": "prepare_campaign"
                      },
                      "campaign_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "template_id",
                      "idempotency_key",
                      "name"
                    ],
                    "properties": {
                      "action": {
                        "const": "create_campaign_draft"
                      },
                      "template_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      },
                      "idempotency_key": {
                        "type": "string",
                        "pattern": "^[A-Za-z0-9_-]{16,100}$"
                      },
                      "name": {
                        "type": "string",
                        "minLength": 1,
                        "maxLength": 120
                      },
                      "objective": {
                        "type": "string",
                        "maxLength": 300
                      },
                      "audience_company": {
                        "type": "string",
                        "minLength": 1,
                        "maxLength": 120,
                        "description": "Optional exact Contact company value. Preparation considers only active, opted-in contacts in this workspace."
                      },
                      "proposed_send_at": {
                        "type": "string",
                        "format": "date-time",
                        "pattern": "^\\\\d{4}-\\\\d{2}-\\\\d{2}T\\\\d{2}:\\\\d{2}:\\\\d{2}\\\\.\\\\d{3}Z$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "campaign_id"
                    ],
                    "properties": {
                      "action": {
                        "const": "campaign_workflow"
                      },
                      "campaign_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "campaign_id",
                      "expected_updated_at"
                    ],
                    "properties": {
                      "action": {
                        "const": "submit_campaign"
                      },
                      "campaign_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      },
                      "expected_updated_at": {
                        "type": "string",
                        "pattern": "^\\\\d{4}-\\\\d{2}-\\\\d{2}T\\\\d{2}:\\\\d{2}:\\\\d{2}(?:\\\\.\\\\d{1,6})?(?:Z|[+-]\\\\d{2}:\\\\d{2})?$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action"
                    ],
                    "properties": {
                      "action": {
                        "const": "list_media"
                      },
                      "limit": {
                        "type": "integer",
                        "minimum": 1,
                        "maximum": 10
                      },
                      "cursor": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "asset_id"
                    ],
                    "properties": {
                      "action": {
                        "const": "get_media"
                      },
                      "asset_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "asset_id"
                    ],
                    "properties": {
                      "action": {
                        "const": "issue_media_url"
                      },
                      "asset_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": ["action", "workflow_key", "event_id", "contact_reference"],
                    "properties": {
                      "action": {"const": "trigger_workflow"},
                      "workflow_key": {"type": "string", "pattern": "^[a-z][a-z0-9_]{2,63}$"},
                      "event_id": {"type": "string", "format": "uuid"},
                      "contact_reference": {"type": "string", "format": "uuid"}
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "request_id",
                      "contact_reference"
                    ],
                    "properties": {
                      "action": {
                        "const": "verify_address"
                      },
                      "request_id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "contact_reference": {
                        "type": "string",
                        "format": "uuid"
                      }
                    }
                  }
                ]
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Recorded message, replay, cancellation, message evidence, resolved contact reference, or campaign summary or held campaign preparation, or campaign draft creation receipt, or campaign workflow state or submission receipt, or media metadata or download link",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "ok",
                    "data",
                    "contract",
                    "environment",
                    "billing_authorized"
                  ],
                  "properties": {
                    "ok": {
                      "const": true
                    },
                    "data": {
                      "oneOf": [
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "request_id",
                            "state",
                            "verification_status",
                            "measured_units"
                          ],
                          "properties": {
                            "request_id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "state": {
                              "const": "settled"
                            },
                            "verification_status": {
                              "enum": [
                                "deliverable",
                                "undeliverable",
                                "risky",
                                "unknown",
                                "not_performed"
                              ]
                            },
                            "measured_units": {
                              "type": "integer",
                              "enum": [
                                0,
                                1
                              ]
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "request_id",
                            "state"
                          ],
                          "properties": {
                            "request_id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "state": {
                              "const": "not_dispatched"
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "message_id",
                            "scheduled_for",
                            "status",
                            "acceptance_recorded"
                          ],
                          "properties": {
                            "message_id": {
                              "type": "string",
                              "format": "uuid",
                              "pattern": "^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$"
                            },
                            "scheduled_for": {
                              "type": "string",
                              "format": "date-time",
                              "pattern": "^\\\\d{4}-\\\\d{2}-\\\\d{2}T\\\\d{2}:\\\\d{2}:\\\\d{2}\\\\.\\\\d{3}Z$"
                            },
                            "status": {
                              "enum": [
                                "held",
                                "queued",
                                "checking",
                                "sending",
                                "accepted",
                                "suppressed",
                                "cancelled",
                                "needs_reconciliation",
                                "delivered",
                                "bounced",
                                "disputed"
                              ]
                            },
                            "acceptance_recorded": {
                              "type": "boolean"
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "message_id",
                            "delivery",
                            "interactions"
                          ],
                          "properties": {
                            "message_id": {
                              "type": "string",
                              "format": "uuid",
                              "pattern": "^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$"
                            },
                            "delivery": {
                              "const": "no_provider_receipt"
                            },
                            "interactions": {
                              "type": "null"
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "message_id",
                            "delivery",
                            "interactions"
                          ],
                          "properties": {
                            "message_id": {
                              "type": "string",
                              "format": "uuid",
                              "pattern": "^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$"
                            },
                            "delivery": {
                              "enum": [
                                "awaiting_outcome",
                                "delivered",
                                "bounced",
                                "disputed"
                              ]
                            },
                            "interactions": {
                              "type": "object",
                              "additionalProperties": false,
                              "required": [
                                "reply",
                                "open_estimated",
                                "click_provider_human",
                                "click_provider_automated",
                                "click_unclassified"
                              ],
                              "properties": {
                                "reply": {
                                  "type": "integer",
                                  "minimum": 0
                                },
                                "open_estimated": {
                                  "type": "integer",
                                  "minimum": 0
                                },
                                "click_provider_human": {
                                  "type": "integer",
                                  "minimum": 0
                                },
                                "click_provider_automated": {
                                  "type": "integer",
                                  "minimum": 0
                                },
                                "click_unclassified": {
                                  "type": "integer",
                                  "minimum": 0
                                }
                              }
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "contact_id",
                            "revision"
                          ],
                          "properties": {
                            "contact_id": {
                              "type": "string",
                              "pattern": "^[a-f0-9]{24}$"
                            },
                            "revision": {
                              "type": "integer",
                              "minimum": 1,
                              "maximum": 2147483647
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "campaign_id",
                            "state"
                          ],
                          "properties": {
                            "campaign_id": {
                              "type": "string",
                              "pattern": "^[a-f0-9]{24}$"
                            },
                            "state": {
                              "const": "not_queued"
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "campaign_id",
                            "state",
                            "dispatch_held",
                            "counts"
                          ],
                          "properties": {
                            "campaign_id": {
                              "type": "string",
                              "pattern": "^[a-f0-9]{24}$"
                            },
                            "state": {
                              "const": "recorded"
                            },
                            "dispatch_held": {
                              "type": "boolean"
                            },
                            "counts": {
                              "type": "object",
                              "additionalProperties": false,
                              "required": [
                                "total",
                                "queued",
                                "in_progress",
                                "awaiting_outcome",
                                "delivered",
                                "bounced",
                                "disputed",
                                "suppressed",
                                "cancelled",
                                "reconciliation",
                                "preflight_failed"
                              ],
                              "properties": {
                                "total": {
                                  "type": "integer",
                                  "minimum": 1,
                                  "maximum": 1000
                                },
                                "queued": {
                                  "type": "integer",
                                  "minimum": 0,
                                  "maximum": 1000
                                },
                                "in_progress": {
                                  "type": "integer",
                                  "minimum": 0,
                                  "maximum": 1000
                                },
                                "awaiting_outcome": {
                                  "type": "integer",
                                  "minimum": 0,
                                  "maximum": 1000
                                },
                                "delivered": {
                                  "type": "integer",
                                  "minimum": 0,
                                  "maximum": 1000
                                },
                                "bounced": {
                                  "type": "integer",
                                  "minimum": 0,
                                  "maximum": 1000
                                },
                                "disputed": {
                                  "type": "integer",
                                  "minimum": 0,
                                  "maximum": 1000
                                },
                                "suppressed": {
                                  "type": "integer",
                                  "minimum": 0,
                                  "maximum": 1000
                                },
                                "cancelled": {
                                  "type": "integer",
                                  "minimum": 0,
                                  "maximum": 1000
                                },
                                "reconciliation": {
                                  "type": "integer",
                                  "minimum": 0,
                                  "maximum": 1000
                                },
                                "preflight_failed": {
                                  "type": "integer",
                                  "minimum": 0,
                                  "maximum": 1000
                                }
                              }
                            },
                            "release_expiry_state": {
                              "enum": [
                                "expired_unclaimed",
                                "expired_reconciliation"
                              ]
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "campaign_id",
                            "state",
                            "duplicate"
                          ],
                          "properties": {
                            "campaign_id": {
                              "type": "string",
                              "pattern": "^[a-f0-9]{24}$"
                            },
                            "state": {
                              "const": "held"
                            },
                            "duplicate": {
                              "const": true
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "campaign_id",
                            "created_as",
                            "duplicate"
                          ],
                          "properties": {
                            "campaign_id": {
                              "type": "string",
                              "pattern": "^[a-f0-9]{24}$"
                            },
                            "created_as": {
                              "const": "draft"
                            },
                            "duplicate": {
                              "const": true
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "campaign_id",
                            "status",
                            "updated_at",
                            "scheduled_for"
                          ],
                          "properties": {
                            "campaign_id": {
                              "type": "string",
                              "pattern": "^[a-f0-9]{24}$"
                            },
                            "status": {
                              "enum": [
                                "draft",
                                "pending_approval",
                                "scheduled",
                                "sending",
                                "sent",
                                "paused"
                              ]
                            },
                            "updated_at": {
                              "type": "string",
                              "pattern": "^\\\\d{4}-\\\\d{2}-\\\\d{2}T\\\\d{2}:\\\\d{2}:\\\\d{2}(?:\\\\.\\\\d{1,6})?(?:Z|[+-]\\\\d{2}:\\\\d{2})?$"
                            },
                            "scheduled_for": {
                              "oneOf": [
                                {
                                  "type": "string",
                                  "pattern": "^\\\\d{4}-\\\\d{2}-\\\\d{2}T\\\\d{2}:\\\\d{2}:\\\\d{2}(?:\\\\.\\\\d{1,6})?(?:Z|[+-]\\\\d{2}:\\\\d{2})?$"
                                },
                                {
                                  "type": "null"
                                }
                              ]
                            },
                            "proposed_send_at": {
                              "type": "string",
                              "format": "date-time",
                              "pattern": "^\\\\d{4}-\\\\d{2}-\\\\d{2}T\\\\d{2}:\\\\d{2}:\\\\d{2}\\\\.\\\\d{3}Z$"
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "campaign_id",
                            "submitted_for_review",
                            "duplicate"
                          ],
                          "properties": {
                            "campaign_id": {
                              "type": "string",
                              "pattern": "^[a-f0-9]{24}$"
                            },
                            "submitted_for_review": {
                              "const": true
                            },
                            "duplicate": {
                              "type": "boolean"
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "id",
                            "title",
                            "kind",
                            "duration_seconds",
                            "placement"
                          ],
                          "properties": {
                            "id": {
                              "type": "string",
                              "pattern": "^[a-f0-9]{24}$"
                            },
                            "title": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 120
                            },
                            "kind": {
                              "enum": [
                                "audio",
                                "video",
                                "attachment"
                              ]
                            },
                            "file_name": {"type": "string", "maxLength": 100},
                            "content_type": {"enum": ["application/pdf", "image/png", "image/jpeg", "text/plain"]},
                            "byte_count": {"type": "integer", "minimum": 1, "maximum": 524288},
                            "duration_seconds": {
                              "type": "number",
                              "minimum": 0
                            },
                            "placement": {
                              "type": "string",
                              "maxLength": 120
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "assets",
                            "next_cursor"
                          ],
                          "properties": {
                            "assets": {
                              "type": "array",
                              "maxItems": 10,
                              "items": {
                                "type": "object",
                                "additionalProperties": false,
                                "required": [
                                  "id",
                                  "title",
                                  "kind",
                                  "duration_seconds",
                                  "placement"
                                ],
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "pattern": "^[a-f0-9]{24}$"
                                  },
                                  "title": {
                                    "type": "string",
                                    "minLength": 1,
                                    "maxLength": 120
                                  },
                                  "kind": {
                                    "enum": [
                                      "audio",
                                      "video",
                                      "attachment"
                                    ]
                                  },
                                  "file_name": {"type": "string", "maxLength": 100},
                                  "content_type": {"enum": ["application/pdf", "image/png", "image/jpeg", "text/plain"]},
                                  "byte_count": {"type": "integer", "minimum": 1, "maximum": 524288},
                                  "duration_seconds": {
                                    "type": "number",
                                    "minimum": 0
                                  },
                                  "placement": {
                                    "type": "string",
                                    "maxLength": 120
                                  }
                                }
                              }
                            },
                            "next_cursor": {
                              "oneOf": [
                                {
                                  "type": "string",
                                  "pattern": "^[a-f0-9]{24}$"
                                },
                                {
                                  "type": "null"
                                }
                              ]
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "id",
                            "download_url",
                            "expires_in"
                          ],
                          "properties": {
                            "id": {
                              "type": "string",
                              "pattern": "^[a-f0-9]{24}$"
                            },
                            "download_url": {
                              "type": "string",
                              "format": "uri",
                              "maxLength": 2200
                            },
                            "expires_in": {
                              "const": 60
                            }
                          }
                        }
                      ]
                    },
                    "contract": {
                      "const": "rosie.core.emailiq.transactional-send.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "billing_authorized": {
                      "const": false
                    }
                  }
                }
              }
            }
          },
          "201": {
            "description": "Held message created or held campaign preparation, or campaign draft creation receipt",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "ok",
                    "data",
                    "contract",
                    "environment",
                    "billing_authorized"
                  ],
                  "properties": {
                    "ok": {
                      "const": true
                    },
                    "data": {
                      "oneOf": [
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "message_id",
                            "scheduled_for",
                            "status",
                            "acceptance_recorded"
                          ],
                          "properties": {
                            "message_id": {
                              "type": "string",
                              "format": "uuid",
                              "pattern": "^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$"
                            },
                            "scheduled_for": {
                              "type": "string",
                              "format": "date-time",
                              "pattern": "^\\\\d{4}-\\\\d{2}-\\\\d{2}T\\\\d{2}:\\\\d{2}:\\\\d{2}\\\\.\\\\d{3}Z$"
                            },
                            "status": {
                              "enum": [
                                "held",
                                "queued",
                                "checking",
                                "sending",
                                "accepted",
                                "suppressed",
                                "cancelled",
                                "needs_reconciliation",
                                "delivered",
                                "bounced",
                                "disputed"
                              ]
                            },
                            "acceptance_recorded": {
                              "type": "boolean"
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "campaign_id",
                            "state",
                            "duplicate"
                          ],
                          "properties": {
                            "campaign_id": {
                              "type": "string",
                              "pattern": "^[a-f0-9]{24}$"
                            },
                            "state": {
                              "const": "held"
                            },
                            "duplicate": {
                              "const": false
                            }
                          }
                        },
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "campaign_id",
                            "created_as",
                            "duplicate"
                          ],
                          "properties": {
                            "campaign_id": {
                              "type": "string",
                              "pattern": "^[a-f0-9]{24}$"
                            },
                            "created_as": {
                              "const": "draft"
                            },
                            "duplicate": {
                              "const": false
                            }
                          }
                        }
                      ]
                    },
                    "contract": {
                      "const": "rosie.core.emailiq.transactional-send.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "billing_authorized": {
                      "const": false
                    }
                  }
                }
              }
            }
          },
          "202": {
            "description": "Address verification pending provider confirmation or settlement",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "ok",
                    "data",
                    "contract",
                    "environment",
                    "billing_authorized"
                  ],
                  "properties": {
                    "ok": {
                      "const": true
                    },
                    "data": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "request_id",
                        "state"
                      ],
                      "properties": {
                        "request_id": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "state": {
                          "const": "pending"
                        }
                      }
                    },
                    "contract": {
                      "const": "rosie.core.emailiq.transactional-send.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "billing_authorized": {
                      "const": false
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "ok",
                    "error",
                    "contract",
                    "environment",
                    "billing_authorized"
                  ],
                  "properties": {
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    },
                    "contract": {
                      "const": "rosie.core.emailiq.transactional-send.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "billing_authorized": {
                      "const": false
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Missing or invalid credential",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "ok",
                    "error",
                    "contract",
                    "environment",
                    "billing_authorized"
                  ],
                  "properties": {
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    },
                    "contract": {
                      "const": "rosie.core.emailiq.transactional-send.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "billing_authorized": {
                      "const": false
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Missing operation scope or installation grant",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "ok",
                    "error",
                    "contract",
                    "environment",
                    "billing_authorized"
                  ],
                  "properties": {
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    },
                    "contract": {
                      "const": "rosie.core.emailiq.transactional-send.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "billing_authorized": {
                      "const": false
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Message, contact reference, or campaign unavailable to this installation",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "ok",
                    "error",
                    "contract",
                    "environment",
                    "billing_authorized"
                  ],
                  "properties": {
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    },
                    "contract": {
                      "const": "rosie.core.emailiq.transactional-send.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "billing_authorized": {
                      "const": false
                    }
                  }
                }
              }
            }
          },
          "405": {
            "description": "Use POST",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "ok",
                    "error",
                    "contract",
                    "environment",
                    "billing_authorized"
                  ],
                  "properties": {
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    },
                    "contract": {
                      "const": "rosie.core.emailiq.transactional-send.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "billing_authorized": {
                      "const": false
                    }
                  }
                }
              }
            }
          },
          "409": {
            "description": "Request, receipt, or state conflict",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "ok",
                    "error",
                    "contract",
                    "environment",
                    "billing_authorized"
                  ],
                  "properties": {
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    },
                    "contract": {
                      "const": "rosie.core.emailiq.transactional-send.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "billing_authorized": {
                      "const": false
                    }
                  }
                }
              }
            }
          },
          "415": {
            "description": "JSON required",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "ok",
                    "error",
                    "contract",
                    "environment",
                    "billing_authorized"
                  ],
                  "properties": {
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    },
                    "contract": {
                      "const": "rosie.core.emailiq.transactional-send.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "billing_authorized": {
                      "const": false
                    }
                  }
                }
              }
            }
          },
          "429": {
            "description": "Daily installation quota reached",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "ok",
                    "error",
                    "contract",
                    "environment",
                    "billing_authorized"
                  ],
                  "properties": {
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    },
                    "contract": {
                      "const": "rosie.core.emailiq.transactional-send.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "billing_authorized": {
                      "const": false
                    }
                  }
                }
              }
            }
          },
          "503": {
            "description": "Staged service unavailable",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "ok",
                    "error",
                    "contract",
                    "environment",
                    "billing_authorized"
                  ],
                  "properties": {
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    },
                    "contract": {
                      "const": "rosie.core.emailiq.transactional-send.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "billing_authorized": {
                      "const": false
                    }
                  }
                }
              }
            }
          }
        },
        "parameters": [
          {
            "name": "X-Data-Env",
            "in": "header",
            "required": true,
            "schema": {
              "const": "dev"
            }
          }
        ]
      }
    }
  },
  "components": {
    "securitySchemes": {
      "bearerAuth": {
        "type": "http",
        "scheme": "bearer"
      },
      "ManagedInstallationToken": {
        "type": "apiKey",
        "in": "header",
        "name": "X-EmailIQ-Integration-Token"
      }
    }
  }
}
`,ji=`{
  "openapi": "3.1.0",
  "info": {
    "title": "Rosie Core Email IQ approved Templates API",
    "version": "1.0.0",
    "description": "Stage-only listing, read and render for individually granted approved templates."
  },
  "paths": {
    "/functions/coreEmailIqTemplates": {
      "post": {
        "operationId": "useApprovedTemplate",
        "parameters": [
          {
            "name": "X-Data-Env",
            "in": "header",
            "required": true,
            "schema": {
              "const": "dev"
            }
          }
        ],
        "security": [
          {
            "ManagedInstallationToken": []
          },
          {
            "bearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "oneOf": [
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action"
                    ],
                    "properties": {
                      "action": {
                        "const": "list_templates"
                      },
                      "limit": {
                        "type": "integer",
                        "minimum": 1,
                        "maximum": 25
                      },
                      "cursor": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "template_id"
                    ],
                    "properties": {
                      "action": {
                        "const": "get_template"
                      },
                      "template_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "template_id",
                      "version",
                      "template_sha256",
                      "variables"
                    ],
                    "properties": {
                      "action": {
                        "const": "render_template"
                      },
                      "template_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      },
                      "version": {
                        "type": "integer",
                        "minimum": 1
                      },
                      "template_sha256": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{64}$"
                      },
                      "variables": {
                        "type": "object",
                        "maxProperties": 32,
                        "propertyNames": {
                          "pattern": "^[a-z][a-z0-9_]{0,63}$"
                        },
                        "additionalProperties": {
                          "type": "string",
                          "maxLength": 2000
                        }
                      }
                    }
                  }
                ]
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Approved metadata page, approved template, or rendered preview",
            "content": {
              "application/json": {
                "schema": {
                  "oneOf": [
                    {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "contract",
                        "environment",
                        "delivery_authorized",
                        "ok",
                        "data",
                        "meta"
                      ],
                      "properties": {
                        "contract": {
                          "const": "rosie.core.emailiq.approved-templates.v1"
                        },
                        "environment": {
                          "const": "isolated_staging"
                        },
                        "delivery_authorized": {
                          "const": false
                        },
                        "ok": {
                          "const": true
                        },
                        "data": {
                          "type": "array",
                          "maxItems": 25,
                          "items": {
                            "type": "object",
                            "additionalProperties": false,
                            "required": [
                              "id",
                              "version",
                              "template_sha256",
                              "name",
                              "category",
                              "render_variable_names"
                            ],
                            "properties": {
                              "id": {
                                "type": "string",
                                "pattern": "^[a-f0-9]{24}$"
                              },
                              "version": {
                                "type": "integer",
                                "minimum": 1
                              },
                              "template_sha256": {
                                "type": "string",
                                "pattern": "^[a-f0-9]{64}$"
                              },
                              "name": {
                                "type": "string",
                                "maxLength": 120
                              },
                              "category": {
                                "type": "string",
                                "maxLength": 60
                              },
                              "render_variable_names": {
                                "type": "array",
                                "maxItems": 32,
                                "uniqueItems": true,
                                "items": {
                                  "type": "string",
                                  "pattern": "^[a-z][a-z0-9_]{0,63}$"
                                }
                              }
                            }
                          }
                        },
                        "meta": {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "next_cursor",
                            "has_more"
                          ],
                          "properties": {
                            "next_cursor": {
                              "anyOf": [
                                {
                                  "type": "string",
                                  "pattern": "^[a-f0-9]{24}$"
                                },
                                {
                                  "type": "null"
                                }
                              ]
                            },
                            "has_more": {
                              "type": "boolean"
                            }
                          }
                        }
                      }
                    },
                    {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "contract",
                        "environment",
                        "delivery_authorized",
                        "ok",
                        "data"
                      ],
                      "properties": {
                        "contract": {
                          "const": "rosie.core.emailiq.approved-templates.v1"
                        },
                        "environment": {
                          "const": "isolated_staging"
                        },
                        "delivery_authorized": {
                          "const": false
                        },
                        "ok": {
                          "const": true
                        },
                        "data": {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "id",
                            "version",
                            "template_sha256",
                            "name",
                            "category",
                            "render_variable_names"
                          ],
                          "properties": {
                            "id": {
                              "type": "string",
                              "pattern": "^[a-f0-9]{24}$"
                            },
                            "version": {
                              "type": "integer",
                              "minimum": 1
                            },
                            "template_sha256": {
                              "type": "string",
                              "pattern": "^[a-f0-9]{64}$"
                            },
                            "name": {
                              "type": "string",
                              "maxLength": 120
                            },
                            "category": {
                              "type": "string",
                              "maxLength": 60
                            },
                            "render_variable_names": {
                              "type": "array",
                              "maxItems": 32,
                              "uniqueItems": true,
                              "items": {
                                "type": "string",
                                "pattern": "^[a-z][a-z0-9_]{0,63}$"
                              }
                            }
                          }
                        }
                      }
                    },
                    {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "contract",
                        "environment",
                        "delivery_authorized",
                        "ok",
                        "data"
                      ],
                      "properties": {
                        "contract": {
                          "const": "rosie.core.emailiq.approved-templates.v1"
                        },
                        "environment": {
                          "const": "isolated_staging"
                        },
                        "delivery_authorized": {
                          "const": false
                        },
                        "ok": {
                          "const": true
                        },
                        "data": {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "id",
                            "version",
                            "template_sha256",
                            "name",
                            "category",
                            "render_variable_names",
                            "subject_line",
                            "html",
                            "delivery_authorized"
                          ],
                          "properties": {
                            "id": {
                              "type": "string",
                              "pattern": "^[a-f0-9]{24}$"
                            },
                            "version": {
                              "type": "integer",
                              "minimum": 1
                            },
                            "template_sha256": {
                              "type": "string",
                              "pattern": "^[a-f0-9]{64}$"
                            },
                            "name": {
                              "type": "string",
                              "maxLength": 120
                            },
                            "category": {
                              "type": "string",
                              "maxLength": 60
                            },
                            "render_variable_names": {
                              "type": "array",
                              "maxItems": 32,
                              "uniqueItems": true,
                              "items": {
                                "type": "string",
                                "pattern": "^[a-z][a-z0-9_]{0,63}$"
                              }
                            },
                            "subject_line": {
                              "type": "string",
                              "maxLength": 200
                            },
                            "html": {
                              "type": "string"
                            },
                            "delivery_authorized": {
                              "const": false
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Invalid request",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "contract",
                    "environment",
                    "delivery_authorized",
                    "ok",
                    "error"
                  ],
                  "properties": {
                    "contract": {
                      "const": "rosie.core.emailiq.approved-templates.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "delivery_authorized": {
                      "const": false
                    },
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Invalid credential",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "contract",
                    "environment",
                    "delivery_authorized",
                    "ok",
                    "error"
                  ],
                  "properties": {
                    "contract": {
                      "const": "rosie.core.emailiq.approved-templates.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "delivery_authorized": {
                      "const": false
                    },
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Scope or staged grant denied",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "contract",
                    "environment",
                    "delivery_authorized",
                    "ok",
                    "error"
                  ],
                  "properties": {
                    "contract": {
                      "const": "rosie.core.emailiq.approved-templates.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "delivery_authorized": {
                      "const": false
                    },
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Template unavailable in this installation",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "contract",
                    "environment",
                    "delivery_authorized",
                    "ok",
                    "error"
                  ],
                  "properties": {
                    "contract": {
                      "const": "rosie.core.emailiq.approved-templates.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "delivery_authorized": {
                      "const": false
                    },
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "405": {
            "description": "Use POST",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "contract",
                    "environment",
                    "delivery_authorized",
                    "ok",
                    "error"
                  ],
                  "properties": {
                    "contract": {
                      "const": "rosie.core.emailiq.approved-templates.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "delivery_authorized": {
                      "const": false
                    },
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "409": {
            "description": "Template changed",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "contract",
                    "environment",
                    "delivery_authorized",
                    "ok",
                    "error"
                  ],
                  "properties": {
                    "contract": {
                      "const": "rosie.core.emailiq.approved-templates.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "delivery_authorized": {
                      "const": false
                    },
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "415": {
            "description": "JSON required",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "contract",
                    "environment",
                    "delivery_authorized",
                    "ok",
                    "error"
                  ],
                  "properties": {
                    "contract": {
                      "const": "rosie.core.emailiq.approved-templates.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "delivery_authorized": {
                      "const": false
                    },
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "422": {
            "description": "Template cannot be rendered with those variables",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "contract",
                    "environment",
                    "delivery_authorized",
                    "ok",
                    "error"
                  ],
                  "properties": {
                    "contract": {
                      "const": "rosie.core.emailiq.approved-templates.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "delivery_authorized": {
                      "const": false
                    },
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "503": {
            "description": "Staging gateway unavailable",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "contract",
                    "environment",
                    "delivery_authorized",
                    "ok",
                    "error"
                  ],
                  "properties": {
                    "contract": {
                      "const": "rosie.core.emailiq.approved-templates.v1"
                    },
                    "environment": {
                      "const": "isolated_staging"
                    },
                    "delivery_authorized": {
                      "const": false
                    },
                    "ok": {
                      "const": false
                    },
                    "error": {
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "code"
                      ],
                      "properties": {
                        "code": {
                          "type": "string"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  "components": {
    "securitySchemes": {
      "ManagedInstallationToken": {
        "type": "apiKey",
        "in": "header",
        "name": "X-EmailIQ-Integration-Token"
      },
      "bearerAuth": {
        "type": "http",
        "scheme": "bearer"
      }
    }
  }
}
`,Mi=`{
  "openapi": "3.1.0",
  "info": {
    "title": "Email IQ Contact Consent API",
    "version": "1.0.0-staging"
  },
  "paths": {
    "/functions/coreEmailIqConsent": {
      "post": {
        "operationId": "emailIqContactConsent",
        "security": [
          {
            "managedInstallationToken": []
          },
          {
            "bearer": []
          }
        ],
        "parameters": [
          {
            "name": "X-Data-Env",
            "in": "header",
            "required": true,
            "schema": {
              "const": "dev"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "oneOf": [
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "contact_id"
                    ],
                    "properties": {
                      "action": {
                        "const": "get_consent"
                      },
                      "contact_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "contact_id",
                      "idempotency_key"
                    ],
                    "properties": {
                      "action": {
                        "const": "suppress_contact"
                      },
                      "contact_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      },
                      "idempotency_key": {
                        "type": "string",
                        "pattern": "^[A-Za-z0-9_-]{16,100}$"
                      }
                    }
                  },
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "action",
                      "contact_id",
                      "idempotency_key"
                    ],
                    "properties": {
                      "action": {
                        "const": "unsubscribe_contact"
                      },
                      "contact_id": {
                        "type": "string",
                        "pattern": "^[a-f0-9]{24}$"
                      },
                      "idempotency_key": {
                        "type": "string",
                        "pattern": "^[A-Za-z0-9_-]{16,100}$"
                      }
                    }
                  }
                ]
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Contact state or original receipt on replay",
            "content": {
              "application/json": {
                "schema": {
                  "oneOf": [
                    {
                      "$ref": "#/components/schemas/Consent"
                    },
                    {
                      "$ref": "#/components/schemas/Replay"
                    }
                  ]
                }
              }
            }
          },
          "201": {
            "description": "New suppression receipt",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Recorded"
                }
              }
            }
          },
          "400": {
            "description": "Invalid request",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Error"
                }
              }
            }
          },
          "401": {
            "description": "Invalid or revoked managed credential",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Error"
                }
              }
            }
          },
          "403": {
            "description": "Missing scope or invalid staging authority",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Error"
                }
              }
            }
          },
          "404": {
            "description": "Contact unavailable to the installation",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Error"
                }
              }
            }
          },
          "405": {
            "description": "Method not supported",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Error"
                }
              }
            }
          },
          "409": {
            "description": "Idempotency conflict",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Error"
                }
              }
            }
          },
          "415": {
            "description": "JSON request required",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Error"
                }
              }
            }
          },
          "503": {
            "description": "Staging authority unavailable or product response unverifiable",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Error"
                }
              }
            }
          }
        }
      }
    }
  },
  "components": {
    "securitySchemes": {
      "managedInstallationToken": {
        "type": "apiKey",
        "name": "X-EmailIQ-Integration-Token",
        "in": "header"
      },
      "bearer": {
        "type": "http",
        "scheme": "bearer"
      }
    },
    "schemas": {
      "Consent": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "contract",
          "environment",
          "delivery_authorized",
          "ok",
          "data"
        ],
        "properties": {
          "contract": {
            "const": "rosie.core.emailiq.contact-consent.v1"
          },
          "environment": {
            "const": "isolated_staging"
          },
          "delivery_authorized": {
            "const": false
          },
          "ok": {
            "const": true
          },
          "data": {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "contact_id",
              "recorded_consent",
              "suppressed",
              "suppression_recorded",
              "delivery_authorized"
            ],
            "properties": {
              "contact_id": {
                "type": "string",
                "pattern": "^[a-f0-9]{24}$"
              },
              "recorded_consent": {
                "enum": [
                  "unknown",
                  "opted_in",
                  "opted_out"
                ]
              },
              "suppressed": {
                "type": "boolean"
              },
              "suppression_recorded": {
                "type": "boolean"
              },
              "delivery_authorized": {
                "const": false
              }
            }
          }
        }
      },
      "Replay": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "contract",
          "environment",
          "delivery_authorized",
          "ok",
          "data"
        ],
        "properties": {
          "contract": {
            "const": "rosie.core.emailiq.contact-consent.v1"
          },
          "environment": {
            "const": "isolated_staging"
          },
          "delivery_authorized": {
            "const": false
          },
          "ok": {
            "const": true
          },
          "data": {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "contact_id",
              "action",
              "suppressed",
              "receipt_id",
              "recorded_at",
              "duplicate"
            ],
            "properties": {
              "contact_id": {
                "type": "string",
                "pattern": "^[a-f0-9]{24}$"
              },
              "action": {
                "enum": [
                  "suppress",
                  "unsubscribe"
                ]
              },
              "suppressed": {
                "const": true
              },
              "receipt_id": {
                "type": "string",
                "format": "uuid"
              },
              "recorded_at": {
                "type": "string",
                "format": "date-time"
              },
              "duplicate": {
                "const": true
              }
            }
          }
        }
      },
      "Recorded": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "contract",
          "environment",
          "delivery_authorized",
          "ok",
          "data"
        ],
        "properties": {
          "contract": {
            "const": "rosie.core.emailiq.contact-consent.v1"
          },
          "environment": {
            "const": "isolated_staging"
          },
          "delivery_authorized": {
            "const": false
          },
          "ok": {
            "const": true
          },
          "data": {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "contact_id",
              "action",
              "suppressed",
              "receipt_id",
              "recorded_at",
              "duplicate"
            ],
            "properties": {
              "contact_id": {
                "type": "string",
                "pattern": "^[a-f0-9]{24}$"
              },
              "action": {
                "enum": [
                  "suppress",
                  "unsubscribe"
                ]
              },
              "suppressed": {
                "const": true
              },
              "receipt_id": {
                "type": "string",
                "format": "uuid"
              },
              "recorded_at": {
                "type": "string",
                "format": "date-time"
              },
              "duplicate": {
                "const": false
              }
            }
          }
        }
      },
      "Error": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "contract",
          "environment",
          "delivery_authorized",
          "ok",
          "error"
        ],
        "properties": {
          "contract": {
            "const": "rosie.core.emailiq.contact-consent.v1"
          },
          "environment": {
            "const": "isolated_staging"
          },
          "delivery_authorized": {
            "const": false
          },
          "ok": {
            "const": false
          },
          "error": {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "code"
            ],
            "properties": {
              "code": {
                "type": "string"
              }
            }
          }
        }
      }
    }
  }
}
`,Ni=[`curl -X POST https://core.rosieai.tech/functions/coreEmailIqApiV1`,`  -H 'Content-Type: application/json'`,`  -H "X-EmailIQ-Integration-Token: $ROSIE_CORE_EMAILIQ_TOKEN"`,`  --data '{"operation":"get_capabilities"}'`].join(` \\
`);function Pi({filename:e,content:t,children:n}){let r=`data:text/plain;charset=utf-8,`+encodeURIComponent(t);return(0,B.jsxs)(`a`,{className:`cmp-button cmp-outline`,href:r,download:e,children:[(0,B.jsx)(ar,{size:15}),n]})}function Fi(){return(0,B.jsxs)(`section`,{className:`api-store-guide`,"aria-labelledby":`api-store-guide`,children:[(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`h2`,{id:`api-store-guide`,children:`Email IQ sandbox reference`}),(0,B.jsx)(`p`,{children:Si.version})]}),(0,B.jsxs)(`dl`,{className:`api-store-facts`,children:[(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`dt`,{children:`Access`}),(0,B.jsx)(`dd`,{children:`Approved server-side sandbox installation or an authorized Core administrator session.`})]}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`dt`,{children:`Test allowance`}),(0,B.jsx)(`dd`,{children:`Each simulation reserves 40 test units. Delivered uses 16. Bounced and suppressed release all 40.`})]}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`dt`,{children:`Limits`}),(0,B.jsx)(`dd`,{children:`Requests up to 4 KiB. Reuse a stable idempotency key when retrying a simulation.`})]})]}),(0,B.jsx)(`ul`,{className:`api-store-operations`,children:Si.operations.map(({name:e,scope:t,description:n})=>(0,B.jsxs)(`li`,{children:[(0,B.jsx)(`code`,{children:e}),(0,B.jsx)(`span`,{children:n}),(0,B.jsx)(`small`,{children:t})]},e))}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`h3`,{children:`Check your installation scopes`}),(0,B.jsx)(`pre`,{children:(0,B.jsx)(`code`,{children:Ni})})]}),(0,B.jsxs)(`div`,{className:`api-store-actions`,children:[(0,B.jsxs)(R,{to:`/emailiq/authorize`,className:`cmp-button cmp-gold`,children:[`Open Email IQ sandbox `,(0,B.jsx)(Vn,{size:15})]}),(0,B.jsx)(R,{to:`/api-store/developer`,className:`cmp-button cmp-outline`,children:`Manage sandbox installations`}),(0,B.jsx)(Pi,{filename:`emailiq-core-openapi.json`,content:Oi,children:`OpenAPI`}),(0,B.jsx)(Pi,{filename:`emailiq-core-client.mjs`,content:Di,children:`JavaScript SDK`})]}),(0,B.jsx)(`p`,{children:`For installation or allowance support, contact your Rosie Core administrator.`})]})}function Ii(){let[e,t]=(0,_.useState)(``),[n,r]=(0,_.useState)(`All`),[i,a]=(0,_.useState)(`All`),o=Ei(e,n,i),s=wi.filter(e=>e.status===`Planned`).length;return(0,_.useEffect)(()=>{let e=document.title;return document.title=`Rosie API Store | Rosie Core`,()=>{document.title=e}},[]),(0,B.jsxs)(`div`,{className:`cmp-page`,children:[(0,B.jsx)(`header`,{className:`cmp-site-header`,children:(0,B.jsxs)(`div`,{className:`cmp-wrap cmp-header-in api-store-header`,children:[(0,B.jsxs)(R,{className:`cmp-wordmark`,to:`/`,children:[(0,B.jsx)(`span`,{className:`cmp-logo`,"aria-hidden":`true`,children:`R`}),(0,B.jsx)(`b`,{children:`Rosie Core`})]}),(0,B.jsxs)(`nav`,{className:`api-store-header-links`,"aria-label":`API Store navigation`,children:[(0,B.jsxs)(R,{className:`api-store-text-link`,to:`/marketplace`,children:[(0,B.jsx)(Bn,{size:15}),` Product marketplace`]}),(0,B.jsxs)(R,{className:`api-store-text-link`,to:`/api-store/developer`,children:[(0,B.jsx)(gr,{size:15}),` Developer sandbox`]}),(0,B.jsx)(R,{className:`cmp-button cmp-outline`,to:`/login`,children:`Sign in`})]})]})}),(0,B.jsxs)(`main`,{className:`cmp-wrap api-store`,children:[(0,B.jsxs)(`div`,{className:`api-store-intro`,children:[(0,B.jsxs)(`div`,{className:`api-store-kicker`,children:[(0,B.jsx)(Ir,{size:16}),` ROSIE AI / DEVELOPER ECOSYSTEM`]}),(0,B.jsxs)(`h1`,{children:[`Build something extraordinary with `,(0,B.jsx)(`em`,{children:`Rosie APIs.`})]}),(0,B.jsx)(`p`,{children:`Discover AI voice, conversation intelligence, email automation, training and shared platform capabilities. Start with the approved Email IQ synthetic sandbox, explore roadmap APIs, and request early integration access.`}),(0,B.jsxs)(`div`,{className:`api-store-hero-actions`,children:[(0,B.jsxs)(`a`,{href:`#api-store-catalog`,className:`cmp-button cmp-gold`,children:[`Explore APIs `,(0,B.jsx)(Vn,{size:16})]}),(0,B.jsxs)(R,{to:`/api-store/developer`,className:`cmp-button cmp-outline`,children:[`Developer sandbox `,(0,B.jsx)(gr,{size:15})]})]}),(0,B.jsxs)(`div`,{className:`api-store-proof`,children:[(0,B.jsxs)(`span`,{children:[(0,B.jsx)(Nr,{size:15}),` Access governed by Rosie Core`]}),(0,B.jsxs)(`span`,{children:[(0,B.jsx)(_r,{size:15}),` `,Ti.length-1,` product families`]}),(0,B.jsxs)(`span`,{children:[(0,B.jsx)(Gn,{size:15}),` `,s,` roadmap contracts`]})]}),(0,B.jsx)(`p`,{className:`api-store-disclosure`,children:`This is a public discovery catalog, not an open API gateway. Only the labeled synthetic sandbox supports approved test access. Roadmap APIs and commercial pricing are not generally available.`})]}),(0,B.jsxs)(`div`,{className:`api-store-filters`,children:[(0,B.jsxs)(`label`,{children:[(0,B.jsx)(`span`,{children:`Search APIs`}),(0,B.jsxs)(`span`,{className:`api-store-search`,children:[(0,B.jsx)(Ar,{size:17,"aria-hidden":`true`}),(0,B.jsx)(`input`,{type:`search`,value:e,onChange:e=>t(e.target.value),placeholder:`Product, capability or scope`})]})]}),(0,B.jsxs)(`label`,{children:[(0,B.jsx)(`span`,{children:`Product`}),(0,B.jsx)(`select`,{value:i,onChange:e=>a(e.target.value),children:Ti.map(e=>(0,B.jsx)(`option`,{value:e,children:e===`All`?`All product families`:e},e))})]}),(0,B.jsxs)(`label`,{children:[(0,B.jsx)(`span`,{children:`Availability`}),(0,B.jsx)(`select`,{value:n,onChange:e=>r(e.target.value),children:[`All`,`Sandbox`,`Planned`].map(e=>(0,B.jsx)(`option`,{children:e===`All`?`All stages`:e},e))})]})]}),(0,B.jsxs)(`section`,{id:`api-store-catalog`,"aria-label":`API catalog`,children:[(0,B.jsxs)(`div`,{className:`api-store-section-heading`,children:[(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`span`,{className:`api-store-kicker`,children:`DISCOVER THE INTEGRATIONS`}),(0,B.jsx)(`h2`,{children:`API marketplace`})]}),(0,B.jsxs)(`p`,{role:`status`,className:`api-store-count`,children:[o.length,` `,o.length===1?`API`:`APIs`,` found`]})]}),(0,B.jsx)(`div`,{className:`api-store-grid`,children:o.map(e=>(0,B.jsxs)(`article`,{className:`api-store-card`,children:[(0,B.jsxs)(`div`,{className:`api-store-card-top`,children:[(0,B.jsx)(`span`,{className:`api-store-card-product`,children:e.product}),(0,B.jsx)(`span`,{className:`api-store-status `+(e.status===`Sandbox`?`is-sandbox`:``),children:e.status})]}),(0,B.jsx)(`h2`,{children:e.name}),(0,B.jsx)(`p`,{children:e.description}),(0,B.jsxs)(`div`,{className:`api-store-card-bottom`,children:[(0,B.jsx)(`small`,{children:e.status===`Sandbox`?`Synthetic test units · no real sends`:`Pricing and launch date pending approval`}),e.version?(0,B.jsxs)(`a`,{href:`#api-store-guide`,children:[`View sandbox reference `,(0,B.jsx)(Vn,{size:14})]}):e.reference?(0,B.jsxs)(`a`,{href:e.reference,children:[`Staging reference `,(0,B.jsx)(Vn,{size:14})]}):(0,B.jsxs)(`a`,{href:`mailto:info@rosieai.tech?subject=`+encodeURIComponent(`Rosie AI API early access: `+e.name),children:[`Request early access `,(0,B.jsx)(or,{size:14})]})]})]},e.key))}),o.length===0&&(0,B.jsxs)(`div`,{className:`api-store-no-results`,children:[(0,B.jsx)(Ar,{size:22}),(0,B.jsx)(`h3`,{children:`No matching APIs`}),(0,B.jsx)(`p`,{children:`Try another product, status, or search term.`}),(0,B.jsx)(`button`,{type:`button`,onClick:()=>{t(``),r(`All`),a(`All`)},children:`Clear filters`})]})]}),(0,B.jsxs)(`div`,{className:`api-store-onboarding`,"aria-label":`How API access works`,children:[(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`span`,{className:`api-store-kicker`,children:`INTEGRATE WITH CONFIDENCE`}),(0,B.jsx)(`h2`,{children:`One place to discover. Governed access when ready.`}),(0,B.jsx)(`p`,{children:`Every integration belongs to a Rosie Core workspace with explicit scopes, revocable credentials, and measured usage. Public pages do not issue tokens or enable billing.`})]}),(0,B.jsxs)(`ol`,{children:[(0,B.jsxs)(`li`,{children:[(0,B.jsx)(fr,{size:19}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`b`,{children:`1. Find your capability`}),(0,B.jsx)(`span`,{children:`Search by Rosie product, workflow or supported test scope.`})]})]}),(0,B.jsxs)(`li`,{children:[(0,B.jsx)(gr,{size:19}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`b`,{children:`2. Request scoped access`}),(0,B.jsx)(`span`,{children:`Sign in with Rosie Core for the approved sandbox or contact us about planned APIs.`})]})]}),(0,B.jsxs)(`li`,{children:[(0,B.jsx)(Nr,{size:19}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`b`,{children:`3. Connect only after approval`}),(0,B.jsx)(`span`,{children:`Protect tokens server-side; entitlements, metering and commercial terms must be verified separately.`})]})]})]})]}),(0,B.jsx)(Fi,{}),(0,B.jsxs)(`section`,{className:`api-store-guide`,"aria-labelledby":`transactional-send-guide`,children:[(0,B.jsx)(`h2`,{id:`transactional-send-guide`,children:`Email Send API · staging design reference`}),(0,B.jsx)(`p`,{children:`An approved Core installation can submit or schedule a held message, check status, cancel before transport, or read verified provider evidence.`}),(0,B.jsxs)(`div`,{className:`api-store-actions`,children:[(0,B.jsx)(Pi,{filename:`emailiq-transactional-send-openapi.json`,content:Ai,children:`Send API OpenAPI`}),(0,B.jsx)(Pi,{filename:`emailiq-transactional-send-client.mjs`,content:ki,children:`Send API JavaScript SDK`})]})]}),(0,B.jsxs)(`section`,{className:`api-store-guide`,"aria-labelledby":`approved-templates-guide`,children:[(0,B.jsx)(`h2`,{id:`approved-templates-guide`,children:`Approved Templates API staging reference`}),(0,B.jsx)(`p`,{children:`List, read, and render approved templates granted to your Core installation.`}),(0,B.jsx)(`div`,{className:`api-store-actions`,children:(0,B.jsx)(Pi,{filename:`emailiq-approved-templates-openapi.json`,content:ji,children:`Templates API OpenAPI`})})]}),(0,B.jsxs)(`section`,{className:`api-store-guide`,"aria-labelledby":`contact-consent-guide`,children:[(0,B.jsx)(`h2`,{id:`contact-consent-guide`,children:`Contact Consent API staging reference`}),(0,B.jsx)(`p`,{children:`Read consent and record an unsubscribe or suppression for contacts shared with your staging installation.`}),(0,B.jsx)(Pi,{filename:`emailiq-contact-consent-openapi.json`,content:Mi,children:`Contact Consent API OpenAPI`})]})]})]})}var Li=[[`01`,`Choose your protection level`,`You decide which supported categories should use customer-managed encryption. An ordinary account does not automatically encrypt existing data.`],[`02`,`Install the browser extension`,`On Chrome, Edge or Firefox, installation must be explicitly approved by you. Only developer preview packages exist today.`],[`03`,`Verify identity and your organization`,`The actual seat, verified customer account and organization must be authorized before any private key pairing.`],[`04`,`Create, unlock and back up your key`,`The extension must create a user-controlled key and require a password. Rosie Core must never receive your plaintext root key.`],[`05`,`Pair and prove access`,`A signed, seat-bound challenge and encrypted recovery acceptance must pass. Until then protected-data synchronization is off.`]];function Ri(){return(0,B.jsx)(`main`,{style:{minHeight:`100vh`,background:`linear-gradient(135deg,#090d17,#1c1730)`,color:`#f6f3ed`,fontFamily:`system-ui,sans-serif`,padding:`36px 20px`},children:(0,B.jsxs)(`div`,{style:{maxWidth:860,margin:`auto`},children:[(0,B.jsxs)(`a`,{href:`/customer/home`,style:{color:`#d9c6a3`,fontSize:13,display:`inline-flex`,alignItems:`center`,gap:7},children:[(0,B.jsx)(Bn,{size:15}),` Rosie Core account`]}),(0,B.jsx)(`div`,{style:{marginTop:38,letterSpacing:3,fontSize:12,color:`#e0bd85`,fontWeight:700},children:`ROSIE CORE / SHARED SECURITY SERVICE`}),(0,B.jsx)(`h1`,{style:{fontSize:`clamp(34px,6vw,62px)`,fontFamily:`Georgia,serif`,fontWeight:500,margin:`12px 0`},children:`Abracadabra`}),(0,B.jsx)(`p`,{style:{fontSize:20,maxWidth:690,lineHeight:1.5},children:`Abracadabra is Rosie Coreâ€™s shared service for customer-held encryption keys and recovery across supported workspaces.`}),(0,B.jsx)(`p`,{style:{marginTop:16,color:`#f7c68b`,border:`1px solid #775c3a`,padding:14,borderRadius:10,fontSize:14},children:`Development preview only. The browser extension is not store-published, customer pairing is disabled, and no live customer record encryption can be claimed yet.`}),(0,B.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(auto-fit,minmax(240px,1fr))`,gap:14,margin:`28px 0`},children:[(0,B.jsxs)(`div`,{style:{border:`1px solid #55455c`,padding:22,borderRadius:16,background:`#171827`},children:[(0,B.jsx)(gr,{size:24,color:`#e0bd85`}),(0,B.jsx)(`h2`,{style:{fontSize:18},children:`Customer-owned keys`}),(0,B.jsx)(`p`,{style:{fontSize:14,color:`#c5c5cd`,lineHeight:1.6},children:`A future production key is created in your extension, not silently by the website. No Rosie staff receives it.`})]}),(0,B.jsxs)(`div`,{style:{border:`1px solid #55455c`,padding:22,borderRadius:16,background:`#171827`},children:[(0,B.jsx)(yr,{size:24,color:`#e0bd85`}),(0,B.jsx)(`h2`,{style:{fontSize:18},children:`Seat and organization security`}),(0,B.jsx)(`p`,{style:{fontSize:14,color:`#c5c5cd`,lineHeight:1.6},children:`Connecting another Rosie product never automatically opens your private records or encryption key.`})]})]}),(0,B.jsxs)(`section`,{style:{margin:`28px 0`},"aria-labelledby":`abra-platform-access`,children:[(0,B.jsx)(`h2`,{id:`abra-platform-access`,style:{fontSize:24,fontFamily:`Georgia,serif`},children:`Platform access`}),(0,B.jsx)(`p`,{style:{color:`#c5c5cd`,fontSize:14,lineHeight:1.6},children:`Direct D links to this module during setup. Customer encryption requires an approved integration on each platform. The integration must verify your current organization and seat, encrypt the selected records on your device, and store ciphertext. Your keys stay in your browser vault.`})]}),(0,B.jsx)(`h2`,{style:{fontSize:24,fontFamily:`Georgia,serif`},children:`How onboarding works`}),Li.map(([e,t,n])=>(0,B.jsxs)(`div`,{style:{display:`flex`,gap:20,padding:`18px 0`,borderBottom:`1px solid #3e3b46`},children:[(0,B.jsx)(`div`,{style:{color:`#e0bd85`,fontWeight:700},children:e}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`strong`,{children:t}),(0,B.jsx)(`p`,{style:{color:`#bfbfc6`,fontSize:14,lineHeight:1.6,margin:`6px 0 0`},children:n})]})]},e)),(0,B.jsxs)(`section`,{style:{border:`1px solid #55455c`,borderRadius:14,padding:22,marginTop:32},children:[(0,B.jsx)(`h2`,{style:{fontSize:18},children:`Developer preview downloads (not production)`}),(0,B.jsx)(`p`,{style:{fontSize:14,color:`#c5c5cd`},children:`Use synthetic data only. Load unpacked extensions manually after reviewing the included README. Installation requires your approval and is not verified by this page.`}),(0,B.jsxs)(`div`,{style:{display:`flex`,gap:12,flexWrap:`wrap`,marginTop:16},children:[(0,B.jsxs)(`a`,{href:`/native/exact-api/downloads/abracadabra-chromium-v060`,target:`_blank`,rel:`noopener noreferrer`,style:{background:`#dec28d`,color:`#1a1320`,padding:`12px 16px`,borderRadius:8,fontSize:14,fontWeight:700},children:[(0,B.jsx)(ar,{size:15,style:{display:`inline`,marginRight:6}}),`Chrome / Edge preview`]}),(0,B.jsx)(`a`,{href:`/native/exact-api/downloads/abracadabra-firefox-v060`,target:`_blank`,rel:`noopener noreferrer`,style:{border:`1px solid #dec28d`,color:`#dec28d`,padding:`12px 16px`,borderRadius:8,fontSize:14},children:`Firefox preview`})]})]}),(0,B.jsxs)(`p`,{style:{fontSize:13,color:`#bfbfc6`,marginTop:24},children:[(0,B.jsx)(Qn,{size:14,style:{display:`inline`,marginRight:5}}),`You may defer Abracadabra during product setup; your protected-data sync remains unavailable until all acceptance checks pass. Defer does not remove normal access controls.`]})]})})}function zi({current:e,eyebrow:t,title:n,intro:r,updated:i,sections:a,otherDoc:o,description:s}){return _.useEffect(()=>{document.title=n+` | Rosie Core`;let e=document.head.querySelector(`meta[name="description"]`);e||(e=document.createElement(`meta`),e.setAttribute(`name`,`description`),document.head.appendChild(e)),e.setAttribute(`content`,s)},[n,s]),(0,B.jsxs)(`div`,{className:`legal-page`,children:[(0,B.jsx)(`header`,{className:`legal-header`,children:(0,B.jsxs)(`div`,{className:`legal-wrap legal-header-in`,children:[(0,B.jsxs)(R,{to:`/`,className:`legal-wordmark`,children:[(0,B.jsx)(`span`,{className:`legal-logo`,"aria-hidden":`true`,children:`R`}),(0,B.jsx)(`b`,{children:`Rosie Core`})]}),(0,B.jsxs)(`nav`,{"aria-label":`Rosie Core legal navigation`,children:[(0,B.jsx)(R,{to:`/`,className:`legal-nav-hide`,children:`Overview`}),(0,B.jsx)(R,{to:`/privacy`,"aria-current":e===`privacy`?`page`:void 0,children:`Privacy`}),(0,B.jsx)(R,{to:`/terms`,"aria-current":e===`terms`?`page`:void 0,children:`Terms`}),(0,B.jsx)(R,{to:`/login`,className:`legal-login`,children:`Log in`})]})]})}),(0,B.jsx)(`section`,{className:`legal-hero`,children:(0,B.jsxs)(`div`,{className:`legal-wrap`,children:[(0,B.jsx)(`span`,{className:`legal-eyebrow`,children:t}),(0,B.jsx)(`h1`,{children:n}),(0,B.jsx)(`p`,{className:`legal-intro`,children:r}),(0,B.jsxs)(`div`,{className:`legal-meta`,children:[(0,B.jsxs)(`span`,{children:[(0,B.jsx)(er,{size:13,"aria-hidden":`true`}),`Last updated `,i]}),(0,B.jsxs)(`span`,{children:[(0,B.jsx)(ur,{size:13,"aria-hidden":`true`}),`Applies to the Rosie Core web application`]})]})]})}),(0,B.jsx)(`main`,{className:`legal-main`,children:(0,B.jsxs)(`div`,{className:`legal-wrap legal-grid`,children:[(0,B.jsxs)(`aside`,{className:`legal-toc`,"aria-label":`On this page`,children:[(0,B.jsx)(`p`,{className:`legal-toc-title`,children:`On this page`}),(0,B.jsx)(`ol`,{children:a.map(e=>(0,B.jsx)(`li`,{children:(0,B.jsx)(`a`,{href:`#`+e.id,children:e.heading})},e.id))}),(0,B.jsxs)(`p`,{className:`legal-toc-note`,children:[o.label,` `,(0,B.jsxs)(R,{to:o.href,children:[`Read the `,o.name]})]})]}),(0,B.jsx)(`article`,{className:`legal-doc`,children:a.map((e,t)=>(0,B.jsxs)(`section`,{id:e.id,className:`legal-section`,children:[(0,B.jsxs)(`h2`,{children:[(0,B.jsx)(`span`,{children:String(t+1).padStart(2,`0`)}),e.heading]}),e.body.map((e,t)=>Array.isArray(e)?(0,B.jsx)(`ul`,{children:e.map(e=>(0,B.jsx)(`li`,{children:e},e))},t):(0,B.jsx)(`p`,{children:e},t))]},e.id))})]})}),(0,B.jsx)(`footer`,{className:`legal-footer`,children:(0,B.jsxs)(`div`,{className:`legal-wrap legal-footer-in`,children:[(0,B.jsxs)(`span`,{className:`legal-wordmark`,children:[(0,B.jsx)(`span`,{className:`legal-logo`,"aria-hidden":`true`,children:`R`}),(0,B.jsx)(`b`,{children:`Rosie Core`})]}),(0,B.jsxs)(`nav`,{"aria-label":`Rosie Core footer`,children:[(0,B.jsx)(R,{to:`/privacy`,children:`Privacy Policy`}),(0,B.jsx)(R,{to:`/terms`,children:`Terms of Service`}),(0,B.jsx)(R,{to:`/marketplace`,children:`Marketplace`}),(0,B.jsx)(`a`,{href:`https://rosieai.tech`,children:`Rosie AI`})]}),(0,B.jsxs)(`p`,{children:[`© `,new Date().getFullYear(),` Rosie AI. Rosie Core is an enterprise orchestration platform for authorized organizations.`]})]})})]})}var Bi=[{id:`scope`,heading:`Scope and who is responsible`,body:[`Rosie AI operates Rosie Core, an enterprise orchestration platform that connects messaging, marketing, billing, reconciliation and AI service workflows for organizations. This policy explains what we collect through the Rosie Core web application, why we collect it and the choices you have.`,`When your organization provides you with a Rosie Core workspace, your organization decides what data is processed in that workspace and for what purpose. In that case the organization is the data controller and Rosie AI acts as its processor, handling data only on its documented instructions. For our own account administration, security, support and billing records, Rosie AI acts as the controller.`,`This policy covers the public pages of this site (including the overview, marketplace, privacy policy and terms of service) and the authenticated Rosie Core console.`]},{id:`information-you-provide`,heading:`Information you provide`,body:[`We collect the information you enter or send to us directly:`,[`Account details such as your name, email address, sign-in provider and the organizations and workspaces you belong to.`,`Workspace configuration such as connected services, routing rules, templates, policies, seat assignments and approval settings.`,`Content you submit to features, including messages, prompts, uploaded files, voice recordings, transcripts and email drafts.`,`Support and administrative communications, including requests, feedback and the records created when an administrator acts on a workspace.`,`Billing details you provide through our payment processor, such as plan selection, billing contact and tax information. We do not store full payment card numbers.`]]},{id:`automatic`,heading:`Information collected automatically`,body:[`When you use Rosie Core we record technical and operational information needed to run the service securely:`,[`Sign-in and session events, timestamps, IP address, device and browser type, and approximate location derived from IP.`,`Pages and actions within the console, feature usage, credit consumption and connector activity.`,`Diagnostic, error and security logs, including signed event receipts and audit evidence used to investigate failures and unauthorized access.`,`Records of consent and authorization decisions, including the scopes you grant to a connected service and when access was revoked.`],`We do not use advertising trackers or sell personal information.`]},{id:`connected-services`,heading:`Connected third-party accounts`,body:[`Rosie Core works by connecting to services you or your organization authorize, for example Google Workspace (Gmail, Calendar, Drive), Microsoft 365, payment and billing providers, email, SMS and voice providers, and AI model and speech providers.`,[`You choose each connection and approve the specific permissions requested. Rosie Core requests the narrowest scopes needed for the feature you enable.`,`Access and refresh tokens are stored encrypted and are used only to perform the actions you or your workspace administrators request. Tokens can be revoked at any time from the console or from the provider's own security settings, which immediately ends our access.`,`Data retrieved from a connected service may be processed to fulfill a request, and specific content may be sent to an AI, speech or communications provider to produce the output you asked for.`,`Connected services are operated by third parties. Their own terms and privacy policies also apply to the data they hold.`]]},{id:`use`,heading:`How we use information`,body:[`We use the information described above to:`,[`Provide, operate and maintain the service, including authentication, workspace access and role enforcement.`,`Route, process and reconcile the events and communications you configure, and generate the AI outputs you request.`,`Meter usage and credits, calculate charges and support billing and financial reconciliation.`,`Protect the service through security monitoring, abuse prevention, audit evidence and incident investigation.`,`Respond to support requests and communicate service, security and billing notices.`,`Improve reliability and features using aggregated or de-identified usage information, and comply with legal obligations.`]]},{id:`ai`,heading:`AI processing`,body:[`Some features send your inputs, and content from connected services, to AI model, speech or transcription providers so that they can return a result. Which providers are used depends on the feature and your workspace configuration.`,[`We do not use customer content to train our own foundation models, and we configure provider integrations to avoid training on your content where the provider offers that control.`,`Providers process content under their own terms, which may include limited retention for abuse monitoring. Retention details are governed by the provider's policy for the model in use.`,`AI output can be incomplete or inaccurate. It is provided to assist your team, not to replace human review of decisions that affect customers, money, legal obligations or compliance.`]]},{id:`cookies`,heading:`Cookies and local storage`,body:[`Rosie Core uses cookies and browser storage that are necessary to operate the service: a session cookie that keeps you signed in, local storage that holds your session token and interface preferences, and short-lived values used to complete a sign-in or an authorization redirect.`,`We do not set advertising or cross-site tracking cookies. Where consent is required for a non-essential cookie, we ask before setting it and honor your choice. Blocking essential cookies prevents sign-in.`]},{id:`sharing`,heading:`How we share information`,body:[`We do not sell personal information. We share it only as follows:`,[`With service providers that host infrastructure, deliver email or messaging, process payments, or provide AI, speech and transcription capability, under contracts that limit their use of the data to providing the service.`,`With your organization: workspace administrators can see activity, configuration and usage within their workspace, and can export records they are entitled to.`,`With connected services, when you direct us to act on your behalf within the permissions you granted.`,`When required by law, legal process or a binding order, or to protect the rights, safety and security of Rosie AI, our customers or the public.`,`In connection with a merger, acquisition, financing or sale of assets, subject to this policy continuing to apply to the transferred data.`]]},{id:`retention`,heading:`How long we keep information`,body:[`We keep account and workspace data for as long as the account is active and for a reasonable period afterwards so that the workspace can be restored or exported. Operational, security and financial records, including audit evidence and reconciliation receipts, may be kept longer where needed for security, dispute resolution or legal and accounting obligations.`,`When retention ends, data is deleted or de-identified. Backup copies are overwritten on their normal cycle. Where your organization controls the workspace, its retention settings and instructions determine how long workspace content is kept.`]},{id:`security`,heading:`Security`,body:[`We protect data with measures including encryption in transit, encryption at rest for stored credentials, least-privilege access to production systems, scoped and revocable integration tokens, signed event verification between services, audit logging and role-based access controls. Multi-factor authentication is available for accounts.`,`No service can guarantee absolute security. If we become aware of a breach affecting your personal information, we notify affected customers and authorities as required by applicable law.`]},{id:`rights`,heading:`Your choices and rights`,body:[`Depending on where you live, you may have the right to access, correct, delete, restrict or object to the processing of your personal information, to receive a portable copy, and to withdraw consent. You can exercise several of these directly in the console:`,[`Update your profile details and security settings, including multi-factor authentication.`,`Disconnect any integration and revoke its tokens from the integration settings.`,`Ask your workspace administrator to export or delete workspace records, or contact us if you are the administrator.`,`Opt out of non-essential email by using the unsubscribe link in the message. Service, security and billing notices are not marketing and are sent regardless.`,`If you are in the EEA or UK, you may lodge a complaint with your local supervisory authority. California residents may request disclosure of the categories of information collected and request deletion; we do not sell or share personal information for cross-context behavioral advertising.`],`We respond to verified requests within the period required by applicable law. An authorized agent may submit a request on your behalf with proof of authorization.`]},{id:`children`,heading:`Children`,body:[`Rosie Core is a business service intended for organizations and their authorized personnel. It is not directed to children, and we do not knowingly collect personal information from anyone under 16. If you believe a child has provided personal information, contact us and we will delete it.`]},{id:`transfers`,heading:`International transfers`,body:[`Rosie AI and its providers may process information in countries other than yours. Where personal information protected by EEA, UK or Swiss law is transferred, we rely on appropriate safeguards such as standard contractual clauses and apply supplementary measures for sensitive data.`]},{id:`changes`,heading:`Changes to this policy`,body:[`We may update this policy to reflect changes in the service, our practices or the law. The updated date at the top of this page shows when it last changed. If a change materially affects how we use personal information, we will notify workspace administrators by email or in the console before it takes effect.`]},{id:`contact`,heading:`Contact us`,body:[`For privacy questions, data subject requests or security concerns, use the support channel inside your Rosie Core workspace or the contact details published on rosieai.tech. Workspace members can also raise a request with their organization administrator, who can act on the workspace directly.`]}];function Vi(){return(0,B.jsx)(zi,{current:`privacy`,eyebrow:`Legal · Privacy`,title:`Privacy Policy`,intro:`What Rosie Core collects, how connected services are used, and the controls you have over your information.`,updated:`November 23, 2026`,description:`How Rosie AI collects, uses, shares and protects information in Rosie Core, including connected third-party accounts, AI processing and your privacy choices.`,sections:Bi,otherDoc:{label:`Looking for the rules of use?`,name:`Terms of Service`,href:`/terms`}})}var Hi=[{id:`acceptance`,heading:`Acceptance of these terms`,body:[`These Terms of Service govern access to and use of Rosie Core, the enterprise orchestration platform operated by Rosie AI, including its public pages and authenticated console. By creating an account, accepting an invitation to a workspace, or using the service, you agree to these terms on your own behalf and, where you act for an organization, on its behalf.`,`If you do not agree, do not use the service. If your organization has signed a separate written agreement covering Rosie Core, that agreement controls where it conflicts with these terms.`]},{id:`eligibility`,heading:`Eligibility and accounts`,body:[`You must be at least 18 years old and legally able to enter into a contract to use Rosie Core. You agree to provide accurate account information, to keep your credentials and multi-factor methods secure, and to notify us promptly of suspected unauthorized access.`,`You are responsible for activity under your account. Accounts are personal; do not share credentials. Workspace administrators are responsible for the users they invite and for the roles they assign.`]},{id:`workspaces`,heading:`Workspaces, roles and administrator authority`,body:[`Rosie Core organizes access into workspaces with assigned roles. Actions taken by a workspace administrator, including inviting users, connecting services, changing configuration, approving requests and managing billing, bind the organization that owns the workspace.`,`We enforce access controls on the server, but the organization is responsible for deciding who should hold each role and for reviewing access periodically. Privileged administrative access may be limited to authorized operators of the organization.`]},{id:`third-party`,heading:`Connected third-party services`,body:[`Rosie Core connects to services you authorize, such as Google Workspace, Microsoft 365, payment processors, email and messaging providers, and AI and speech providers. By connecting a service you confirm that you have the authority to grant that access and that doing so does not violate the provider's terms or your organization's policies.`,[`You grant Rosie Core permission to access and act within the scopes you approve. You can revoke access at any time from the console or the provider.`,`Your use of a connected service remains subject to that provider's own terms and fees.`,`We are not responsible for the availability, accuracy or conduct of third-party services, or for changes they make to their APIs or permissions.`]]},{id:`acceptable-use`,heading:`Acceptable use`,body:[`You agree not to:`,[`Use the service to violate any law, regulation or third-party right, including privacy, intellectual property and marketing-consent rules.`,`Send unlawful, deceptive, harassing or unsolicited bulk communications, or use the service in a way that damages the reputation or deliverability of the platform.`,`Access accounts, workspaces or data you are not authorized to access, or attempt to bypass role, tenant or integration controls.`,`Probe, scan or test the vulnerability of the service, or interfere with its operation, except under a written authorization from us.`,`Reverse engineer, resell or provide the service to third parties except as expressly permitted, or use it to build a competing product.`,`Upload malware or content that infringes rights, and use the service for decisions that require licensed professional advice without appropriate human review.`],`We may suspend access to protect the service, other customers or the public while we investigate a suspected violation.`]},{id:`ai-output`,heading:`AI-generated content`,body:[`Rosie Core uses AI models and speech services to generate drafts, summaries, recommendations, transcriptions and other output. AI output can be inaccurate, incomplete or biased, and it does not constitute legal, financial, medical, tax or other professional advice.`,`You are responsible for reviewing output before you rely on it or send it to anyone, and for keeping a human decision-maker in the loop wherever the outcome affects a customer, a payment, a legal obligation or a regulatory requirement. You are responsible for the content you send and for obtaining any consent required for automated calls, messages or recordings.`]},{id:`billing`,heading:`Subscriptions, credits and payment`,body:[`Paid plans, seats and credit packs are billed through our payment processor. By subscribing you authorize recurring charges at the interval shown at checkout until you cancel. Fees are stated in the currency shown and exclude taxes, which are added where required.`,[`Credits are consumed by metered usage as described in the console. Included credits are granted per billing cycle and do not roll over unless your plan states otherwise.`,`Cancellation stops future renewal. Access continues to the end of the paid period, and fees already paid are not refunded except where required by law or expressly stated at purchase.`,`We may change prices with advance notice before your next renewal. If a charge fails, we may retry it and may suspend paid features until payment is resolved.`]]},{id:`content`,heading:`Customer content and intellectual property`,body:[`You and your organization retain ownership of the content you submit to Rosie Core and of the data in your workspaces. You grant Rosie AI a limited license to host, process, transmit and display that content solely to provide and secure the service, as described in the Privacy Policy.`,`You are responsible for having the rights and consents needed for the content you submit, including customer records, recordings and connected mailbox or calendar data. Rosie AI owns the service, its software, documentation and design, and all related intellectual property. If you send us feedback, we may use it without obligation to you.`]},{id:`availability`,heading:`Availability, changes and beta features`,body:[`We work to keep Rosie Core available and secure, but unless a separate written agreement states otherwise we do not guarantee uninterrupted service or a specific uptime level. We may perform maintenance, and we may change, deprecate or replace features, giving reasonable notice where a change materially affects your use.`,`Features labeled preview, beta or pilot are provided as-is, may change without notice and should not be relied on for production obligations without your own acceptance testing.`]},{id:`disclaimers`,heading:`Disclaimers`,body:[`To the maximum extent permitted by law, the service is provided as is and as available, and Rosie AI disclaims all implied warranties, including merchantability, fitness for a particular purpose, title and non-infringement. We do not warrant that output will be accurate, that integrations will remain continuously available, or that the service will be free of errors or interruption.`]},{id:`liability`,heading:`Limitation of liability`,body:[`To the maximum extent permitted by law, neither party is liable for indirect, incidental, special, consequential, exemplary or punitive damages, or for lost profits, revenue, data or goodwill, even if advised of the possibility. Rosie AI's total liability arising out of or relating to the service is limited to the amounts you paid for the service in the twelve months before the event giving rise to the claim.`,`These limits do not apply to liability that cannot be limited by law, to your payment obligations, or to either party's breach of the other's intellectual property rights or confidentiality obligations.`]},{id:`indemnity`,heading:`Indemnification`,body:[`You agree to defend and indemnify Rosie AI against claims and costs arising from your content, your use of the service in violation of these terms or applicable law, or your connected-service activity, including claims that messages, calls or recordings were sent or made without required consent.`]},{id:`termination`,heading:`Suspension and termination`,body:[`You may stop using the service at any time and may cancel a paid plan as described in the console. We may suspend or terminate access if you materially breach these terms, fail to pay, or create a security or legal risk, and we will give notice where practicable.`,`On termination, your right to use the service ends. We make workspace data available for export for a reasonable period, after which it is deleted according to the retention practices in the Privacy Policy. Provisions that by their nature should survive, including payment, intellectual property, disclaimers, liability and indemnity, survive termination.`]},{id:`law`,heading:`Governing law and disputes`,body:[`These terms are governed by the laws of the jurisdiction in which Rosie AI is established, without regard to conflict-of-law rules, and the courts of that jurisdiction have exclusive venue, unless a separate written agreement provides otherwise or mandatory consumer law in your country requires a different forum.`,`Before filing a claim, you agree to contact us and attempt to resolve the dispute informally for at least 30 days.`]},{id:`changes`,heading:`Changes to these terms`,body:[`We may update these terms to reflect changes in the service, our practices or the law. The updated date at the top of this page shows when it last changed. If a change materially affects your rights or obligations, we will notify workspace administrators by email or in the console before it takes effect. Continuing to use the service after the effective date means you accept the updated terms.`]},{id:`contact`,heading:`Contact us`,body:[`Questions about these terms, billing or account issues: use the support channel inside your Rosie Core workspace or the contact details published on rosieai.tech. Security reports should be sent through the same channel and marked as a security matter.`]}];function Ui(){return(0,B.jsx)(zi,{current:`terms`,eyebrow:`Legal · Terms`,title:`Terms of Service`,intro:`The rules that apply when you and your organization use Rosie Core, including connected services, AI output and billing.`,updated:`November 23, 2026`,description:`The terms governing use of Rosie Core: accounts and workspaces, connected third-party services, acceptable use, AI output, subscriptions and credits, and liability.`,sections:Hi,otherDoc:{label:`How we handle data:`,name:`Privacy Policy`,href:`/privacy`}})}function Wi({icon:e,title:t,subtitle:n,footer:r,children:i}){return(0,B.jsx)(`div`,{className:`min-h-screen flex items-center justify-center bg-background px-4`,children:(0,B.jsxs)(`div`,{className:`w-full max-w-md`,children:[(0,B.jsxs)(`div`,{className:`text-center mb-10`,children:[(0,B.jsx)(`div`,{className:`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary mb-4`,children:(0,B.jsx)(e,{className:`w-7 h-7 text-primary-foreground`,"aria-hidden":`true`})}),(0,B.jsx)(`h1`,{className:`text-3xl font-bold tracking-tight text-foreground`,children:t}),n&&(0,B.jsx)(`p`,{className:`text-muted-foreground mt-2`,children:n})]}),(0,B.jsx)(`div`,{className:`bg-card rounded-2xl shadow-sm border border-border p-8`,children:i}),r&&(0,B.jsx)(`p`,{className:`text-center text-sm text-muted-foreground mt-6`,children:r})]})})}function Gi(e,t){if(typeof e==`function`)return e(t);e!=null&&(e.current=t)}function Ki(...e){return t=>{let n=!1,r=e.map(e=>{let r=Gi(e,t);return!n&&typeof r==`function`&&(n=!0),r});if(n)return()=>{for(let t=0;t<r.length;t++){let n=r[t];typeof n==`function`?n():Gi(e[t],null)}}}}var H=Symbol.for(`react.lazy`),U=_.use;function qi(e){return typeof e==`object`&&!!e&&`then`in e}function Ji(e){return typeof e==`object`&&!!e&&`$$typeof`in e&&e.$$typeof===H&&`_payload`in e&&qi(e._payload)}function Yi(e){let t=Zi(e),n=_.forwardRef((e,n)=>{let{children:r,...i}=e;Ji(r)&&typeof U==`function`&&(r=U(r._payload));let a=_.Children.toArray(r),o=a.find($i);if(o){let e=o.props.children,r=a.map(t=>t===o?_.Children.count(e)>1?_.Children.only(null):_.isValidElement(e)?e.props.children:null:t);return(0,B.jsx)(t,{...i,ref:n,children:_.isValidElement(e)?_.cloneElement(e,void 0,r):null})}return(0,B.jsx)(t,{...i,ref:n,children:r})});return n.displayName=`${e}.Slot`,n}var Xi=Yi(`Slot`);function Zi(e){let t=_.forwardRef((e,t)=>{let{children:n,...r}=e;if(Ji(n)&&typeof U==`function`&&(n=U(n._payload)),_.isValidElement(n)){let e=ta(n),i=ea(r,n.props);return n.type!==_.Fragment&&(i.ref=t?Ki(t,e):e),_.cloneElement(n,i)}return _.Children.count(n)>1?_.Children.only(null):null});return t.displayName=`${e}.SlotClone`,t}var Qi=Symbol(`radix.slottable`);function $i(e){return _.isValidElement(e)&&typeof e.type==`function`&&`__radixId`in e.type&&e.type.__radixId===Qi}function ea(e,t){let n={...t};for(let r in t){let i=e[r],a=t[r];/^on[A-Z]/.test(r)?i&&a?n[r]=(...e)=>{let t=a(...e);return i(...e),t}:i&&(n[r]=i):r===`style`?n[r]={...i,...a}:r===`className`&&(n[r]=[i,a].filter(Boolean).join(` `))}return{...e,...n}}function ta(e){let t=Object.getOwnPropertyDescriptor(e.props,`ref`)?.get,n=t&&`isReactWarning`in t&&t.isReactWarning;return n?e.ref:(t=Object.getOwnPropertyDescriptor(e,`ref`)?.get,n=t&&`isReactWarning`in t&&t.isReactWarning,n?e.props.ref:e.props.ref||e.ref)}function na(e){var t,n,r=``;if(typeof e==`string`||typeof e==`number`)r+=e;else if(typeof e==`object`)if(Array.isArray(e)){var i=e.length;for(t=0;t<i;t++)e[t]&&(n=na(e[t]))&&(r&&(r+=` `),r+=n)}else for(n in e)e[n]&&(r&&(r+=` `),r+=n);return r}function ra(){for(var e,t,n=0,r=``,i=arguments.length;n<i;n++)(e=arguments[n])&&(t=na(e))&&(r&&(r+=` `),r+=t);return r}var ia=e=>typeof e==`boolean`?`${e}`:e===0?`0`:e,aa=ra,oa=(e,t)=>n=>{if(t?.variants==null)return aa(e,n?.class,n?.className);let{variants:r,defaultVariants:i}=t,a=Object.keys(r).map(e=>{let t=n?.[e],a=i?.[e];if(t===null)return null;let o=ia(t)||ia(a);return r[e][o]}),o=n&&Object.entries(n).reduce((e,t)=>{let[n,r]=t;return r===void 0||(e[n]=r),e},{});return aa(e,a,t?.compoundVariants?.reduce((e,t)=>{let{class:n,className:r,...a}=t;return Object.entries(a).every(e=>{let[t,n]=e;return Array.isArray(n)?n.includes({...i,...o}[t]):{...i,...o}[t]===n})?[...e,n,r]:e},[]),n?.class,n?.className)},sa=(e,t)=>{let n=Array(e.length+t.length);for(let t=0;t<e.length;t++)n[t]=e[t];for(let r=0;r<t.length;r++)n[e.length+r]=t[r];return n},ca=(e,t)=>({classGroupId:e,validator:t}),la=(e=new Map,t=null,n)=>({nextPart:e,validators:t,classGroupId:n}),ua=`-`,da=[],fa=`arbitrary..`,pa=e=>{let t=ga(e),{conflictingClassGroups:n,conflictingClassGroupModifiers:r}=e;return{getClassGroupId:e=>{if(e.startsWith(`[`)&&e.endsWith(`]`))return ha(e);let n=e.split(ua);return ma(n,+(n[0]===``&&n.length>1),t)},getConflictingClassGroupIds:(e,t)=>{if(t){let t=r[e],i=n[e];return t?i?sa(i,t):t:i||da}return n[e]||da}}},ma=(e,t,n)=>{if(e.length-t===0)return n.classGroupId;let r=e[t],i=n.nextPart.get(r);if(i){let n=ma(e,t+1,i);if(n)return n}let a=n.validators;if(a===null)return;let o=t===0?e.join(ua):e.slice(t).join(ua),s=a.length;for(let e=0;e<s;e++){let t=a[e];if(t.validator(o))return t.classGroupId}},ha=e=>e.slice(1,-1).indexOf(`:`)===-1?void 0:(()=>{let t=e.slice(1,-1),n=t.indexOf(`:`),r=t.slice(0,n);return r?fa+r:void 0})(),ga=e=>{let{theme:t,classGroups:n}=e;return _a(n,t)},_a=(e,t)=>{let n=la();for(let r in e){let i=e[r];va(i,n,r,t)}return n},va=(e,t,n,r)=>{let i=e.length;for(let a=0;a<i;a++){let i=e[a];ya(i,t,n,r)}},ya=(e,t,n,r)=>{if(typeof e==`string`){ba(e,t,n);return}if(typeof e==`function`){xa(e,t,n,r);return}Sa(e,t,n,r)},ba=(e,t,n)=>{let r=e===``?t:Ca(t,e);r.classGroupId=n},xa=(e,t,n,r)=>{if(wa(e)){va(e(r),t,n,r);return}t.validators===null&&(t.validators=[]),t.validators.push(ca(n,e))},Sa=(e,t,n,r)=>{let i=Object.entries(e),a=i.length;for(let e=0;e<a;e++){let[a,o]=i[e];va(o,Ca(t,a),n,r)}},Ca=(e,t)=>{let n=e,r=t.split(ua),i=r.length;for(let e=0;e<i;e++){let t=r[e],i=n.nextPart.get(t);i||(i=la(),n.nextPart.set(t,i)),n=i}return n},wa=e=>`isThemeGetter`in e&&e.isThemeGetter===!0,W=e=>{if(e<1)return{get:()=>void 0,set:()=>{}};let t=0,n=Object.create(null),r=Object.create(null),i=(i,a)=>{n[i]=a,t++,t>e&&(t=0,r=n,n=Object.create(null))};return{get(e){let t=n[e];if(t!==void 0)return t;if((t=r[e])!==void 0)return i(e,t),t},set(e,t){e in n?n[e]=t:i(e,t)}}},Ta=`!`,Ea=`:`,Da=[],Oa=(e,t,n,r,i)=>({modifiers:e,hasImportantModifier:t,baseClassName:n,maybePostfixModifierPosition:r,isExternal:i}),ka=e=>{let{prefix:t,experimentalParseClassName:n}=e,r=e=>{let t=[],n=0,r=0,i=0,a,o=e.length;for(let s=0;s<o;s++){let o=e[s];if(n===0&&r===0){if(o===Ea){t.push(e.slice(i,s)),i=s+1;continue}if(o===`/`){a=s;continue}}o===`[`?n++:o===`]`?n--:o===`(`?r++:o===`)`&&r--}let s=t.length===0?e:e.slice(i),c=s,l=!1;s.endsWith(Ta)?(c=s.slice(0,-1),l=!0):s.startsWith(Ta)&&(c=s.slice(1),l=!0);let u=a&&a>i?a-i:void 0;return Oa(t,l,c,u)};if(t){let e=t+Ea,n=r;r=t=>t.startsWith(e)?n(t.slice(e.length)):Oa(Da,!1,t,void 0,!0)}if(n){let e=r;r=t=>n({className:t,parseClassName:e})}return r},Aa=e=>{let t=new Map;return e.orderSensitiveModifiers.forEach((e,n)=>{t.set(e,1e6+n)}),e=>{let n=[],r=[];for(let i=0;i<e.length;i++){let a=e[i],o=a[0]===`[`,s=t.has(a);o||s?(r.length>0&&(r.sort(),n.push(...r),r=[]),n.push(a)):r.push(a)}return r.length>0&&(r.sort(),n.push(...r)),n}},ja=e=>({cache:W(e.cacheSize),parseClassName:ka(e),sortModifiers:Aa(e),...pa(e)}),Ma=/\s+/,Na=(e,t)=>{let{parseClassName:n,getClassGroupId:r,getConflictingClassGroupIds:i,sortModifiers:a}=t,o=[],s=e.trim().split(Ma),c=``;for(let e=s.length-1;e>=0;--e){let t=s[e],{isExternal:l,modifiers:u,hasImportantModifier:d,baseClassName:f,maybePostfixModifierPosition:p}=n(t);if(l){c=t+(c.length>0?` `+c:c);continue}let m=!!p,h=r(m?f.substring(0,p):f);if(!h){if(!m){c=t+(c.length>0?` `+c:c);continue}if(h=r(f),!h){c=t+(c.length>0?` `+c:c);continue}m=!1}let g=u.length===0?``:u.length===1?u[0]:a(u).join(`:`),_=d?g+Ta:g,v=_+h;if(o.indexOf(v)>-1)continue;o.push(v);let y=i(h,m);for(let e=0;e<y.length;++e){let t=y[e];o.push(_+t)}c=t+(c.length>0?` `+c:c)}return c},Pa=(...e)=>{let t=0,n,r,i=``;for(;t<e.length;)(n=e[t++])&&(r=Fa(n))&&(i&&(i+=` `),i+=r);return i},Fa=e=>{if(typeof e==`string`)return e;let t,n=``;for(let r=0;r<e.length;r++)e[r]&&(t=Fa(e[r]))&&(n&&(n+=` `),n+=t);return n},Ia=(e,...t)=>{let n,r,i,a,o=o=>(n=ja(t.reduce((e,t)=>t(e),e())),r=n.cache.get,i=n.cache.set,a=s,s(o)),s=e=>{let t=r(e);if(t)return t;let a=Na(e,n);return i(e,a),a};return a=o,(...e)=>a(Pa(...e))},La=[],G=e=>{let t=t=>t[e]||La;return t.isThemeGetter=!0,t},Ra=/^\[(?:(\w[\w-]*):)?(.+)\]$/i,za=/^\((?:(\w[\w-]*):)?(.+)\)$/i,Ba=/^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/,Va=/^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/,Ha=/\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^0$/,Ua=/^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix)\(.+\)$/,Wa=/^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/,Ga=/^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/,Ka=e=>Ba.test(e),K=e=>!!e&&!Number.isNaN(Number(e)),qa=e=>!!e&&Number.isInteger(Number(e)),Ja=e=>e.endsWith(`%`)&&K(e.slice(0,-1)),Ya=e=>Va.test(e),Xa=()=>!0,Za=e=>Ha.test(e)&&!Ua.test(e),Qa=()=>!1,$a=e=>Wa.test(e),eo=e=>Ga.test(e),to=e=>!q(e)&&!J(e),no=e=>_o(e,xo,Qa),q=e=>Ra.test(e),ro=e=>_o(e,X,Za),io=e=>_o(e,So,K),ao=e=>_o(e,wo,Xa),oo=e=>_o(e,Co,Qa),so=e=>_o(e,yo,Qa),co=e=>_o(e,bo,eo),lo=e=>_o(e,To,$a),J=e=>za.test(e),uo=e=>vo(e,X),fo=e=>vo(e,Co),po=e=>vo(e,yo),mo=e=>vo(e,xo),ho=e=>vo(e,bo),Y=e=>vo(e,To,!0),go=e=>vo(e,wo,!0),_o=(e,t,n)=>{let r=Ra.exec(e);return r?r[1]?t(r[1]):n(r[2]):!1},vo=(e,t,n=!1)=>{let r=za.exec(e);return r?r[1]?t(r[1]):n:!1},yo=e=>e===`position`||e===`percentage`,bo=e=>e===`image`||e===`url`,xo=e=>e===`length`||e===`size`||e===`bg-size`,X=e=>e===`length`,So=e=>e===`number`,Co=e=>e===`family-name`,wo=e=>e===`number`||e===`weight`,To=e=>e===`shadow`,Eo=Ia(()=>{let e=G(`color`),t=G(`font`),n=G(`text`),r=G(`font-weight`),i=G(`tracking`),a=G(`leading`),o=G(`breakpoint`),s=G(`container`),c=G(`spacing`),l=G(`radius`),u=G(`shadow`),d=G(`inset-shadow`),f=G(`text-shadow`),p=G(`drop-shadow`),m=G(`blur`),h=G(`perspective`),g=G(`aspect`),_=G(`ease`),v=G(`animate`),y=()=>[`auto`,`avoid`,`all`,`avoid-page`,`page`,`left`,`right`,`column`],b=()=>[`center`,`top`,`bottom`,`left`,`right`,`top-left`,`left-top`,`top-right`,`right-top`,`bottom-right`,`right-bottom`,`bottom-left`,`left-bottom`],x=()=>[...b(),J,q],S=()=>[`auto`,`hidden`,`clip`,`visible`,`scroll`],C=()=>[`auto`,`contain`,`none`],w=()=>[J,q,c],T=()=>[Ka,`full`,`auto`,...w()],ee=()=>[qa,`none`,`subgrid`,J,q],te=()=>[`auto`,{span:[`full`,qa,J,q]},qa,J,q],ne=()=>[qa,`auto`,J,q],E=()=>[`auto`,`min`,`max`,`fr`,J,q],D=()=>[`start`,`end`,`center`,`between`,`around`,`evenly`,`stretch`,`baseline`,`center-safe`,`end-safe`],re=()=>[`start`,`end`,`center`,`stretch`,`center-safe`,`end-safe`],O=()=>[`auto`,...w()],ie=()=>[Ka,`auto`,`full`,`dvw`,`dvh`,`lvw`,`lvh`,`svw`,`svh`,`min`,`max`,`fit`,...w()],k=()=>[Ka,`screen`,`full`,`dvw`,`lvw`,`svw`,`min`,`max`,`fit`,...w()],A=()=>[Ka,`screen`,`full`,`lh`,`dvh`,`lvh`,`svh`,`min`,`max`,`fit`,...w()],j=()=>[e,J,q],ae=()=>[...b(),po,so,{position:[J,q]}],oe=()=>[`no-repeat`,{repeat:[``,`x`,`y`,`space`,`round`]}],M=()=>[`auto`,`cover`,`contain`,mo,no,{size:[J,q]}],se=()=>[Ja,uo,ro],N=()=>[``,`none`,`full`,l,J,q],P=()=>[``,K,uo,ro],ce=()=>[`solid`,`dashed`,`dotted`,`double`],le=()=>[`normal`,`multiply`,`screen`,`overlay`,`darken`,`lighten`,`color-dodge`,`color-burn`,`hard-light`,`soft-light`,`difference`,`exclusion`,`hue`,`saturation`,`color`,`luminosity`],F=()=>[K,Ja,po,so],ue=()=>[``,`none`,m,J,q],de=()=>[`none`,K,J,q],fe=()=>[`none`,K,J,q],pe=()=>[K,J,q],me=()=>[Ka,`full`,...w()];return{cacheSize:500,theme:{animate:[`spin`,`ping`,`pulse`,`bounce`],aspect:[`video`],blur:[Ya],breakpoint:[Ya],color:[Xa],container:[Ya],"drop-shadow":[Ya],ease:[`in`,`out`,`in-out`],font:[to],"font-weight":[`thin`,`extralight`,`light`,`normal`,`medium`,`semibold`,`bold`,`extrabold`,`black`],"inset-shadow":[Ya],leading:[`none`,`tight`,`snug`,`normal`,`relaxed`,`loose`],perspective:[`dramatic`,`near`,`normal`,`midrange`,`distant`,`none`],radius:[Ya],shadow:[Ya],spacing:[`px`,K],text:[Ya],"text-shadow":[Ya],tracking:[`tighter`,`tight`,`normal`,`wide`,`wider`,`widest`]},classGroups:{aspect:[{aspect:[`auto`,`square`,Ka,q,J,g]}],container:[`container`],columns:[{columns:[K,q,J,s]}],"break-after":[{"break-after":y()}],"break-before":[{"break-before":y()}],"break-inside":[{"break-inside":[`auto`,`avoid`,`avoid-page`,`avoid-column`]}],"box-decoration":[{"box-decoration":[`slice`,`clone`]}],box:[{box:[`border`,`content`]}],display:[`block`,`inline-block`,`inline`,`flex`,`inline-flex`,`table`,`inline-table`,`table-caption`,`table-cell`,`table-column`,`table-column-group`,`table-footer-group`,`table-header-group`,`table-row-group`,`table-row`,`flow-root`,`grid`,`inline-grid`,`contents`,`list-item`,`hidden`],sr:[`sr-only`,`not-sr-only`],float:[{float:[`right`,`left`,`none`,`start`,`end`]}],clear:[{clear:[`left`,`right`,`both`,`none`,`start`,`end`]}],isolation:[`isolate`,`isolation-auto`],"object-fit":[{object:[`contain`,`cover`,`fill`,`none`,`scale-down`]}],"object-position":[{object:x()}],overflow:[{overflow:S()}],"overflow-x":[{"overflow-x":S()}],"overflow-y":[{"overflow-y":S()}],overscroll:[{overscroll:C()}],"overscroll-x":[{"overscroll-x":C()}],"overscroll-y":[{"overscroll-y":C()}],position:[`static`,`fixed`,`absolute`,`relative`,`sticky`],inset:[{inset:T()}],"inset-x":[{"inset-x":T()}],"inset-y":[{"inset-y":T()}],start:[{"inset-s":T(),start:T()}],end:[{"inset-e":T(),end:T()}],"inset-bs":[{"inset-bs":T()}],"inset-be":[{"inset-be":T()}],top:[{top:T()}],right:[{right:T()}],bottom:[{bottom:T()}],left:[{left:T()}],visibility:[`visible`,`invisible`,`collapse`],z:[{z:[qa,`auto`,J,q]}],basis:[{basis:[Ka,`full`,`auto`,s,...w()]}],"flex-direction":[{flex:[`row`,`row-reverse`,`col`,`col-reverse`]}],"flex-wrap":[{flex:[`nowrap`,`wrap`,`wrap-reverse`]}],flex:[{flex:[K,Ka,`auto`,`initial`,`none`,q]}],grow:[{grow:[``,K,J,q]}],shrink:[{shrink:[``,K,J,q]}],order:[{order:[qa,`first`,`last`,`none`,J,q]}],"grid-cols":[{"grid-cols":ee()}],"col-start-end":[{col:te()}],"col-start":[{"col-start":ne()}],"col-end":[{"col-end":ne()}],"grid-rows":[{"grid-rows":ee()}],"row-start-end":[{row:te()}],"row-start":[{"row-start":ne()}],"row-end":[{"row-end":ne()}],"grid-flow":[{"grid-flow":[`row`,`col`,`dense`,`row-dense`,`col-dense`]}],"auto-cols":[{"auto-cols":E()}],"auto-rows":[{"auto-rows":E()}],gap:[{gap:w()}],"gap-x":[{"gap-x":w()}],"gap-y":[{"gap-y":w()}],"justify-content":[{justify:[...D(),`normal`]}],"justify-items":[{"justify-items":[...re(),`normal`]}],"justify-self":[{"justify-self":[`auto`,...re()]}],"align-content":[{content:[`normal`,...D()]}],"align-items":[{items:[...re(),{baseline:[``,`last`]}]}],"align-self":[{self:[`auto`,...re(),{baseline:[``,`last`]}]}],"place-content":[{"place-content":D()}],"place-items":[{"place-items":[...re(),`baseline`]}],"place-self":[{"place-self":[`auto`,...re()]}],p:[{p:w()}],px:[{px:w()}],py:[{py:w()}],ps:[{ps:w()}],pe:[{pe:w()}],pbs:[{pbs:w()}],pbe:[{pbe:w()}],pt:[{pt:w()}],pr:[{pr:w()}],pb:[{pb:w()}],pl:[{pl:w()}],m:[{m:O()}],mx:[{mx:O()}],my:[{my:O()}],ms:[{ms:O()}],me:[{me:O()}],mbs:[{mbs:O()}],mbe:[{mbe:O()}],mt:[{mt:O()}],mr:[{mr:O()}],mb:[{mb:O()}],ml:[{ml:O()}],"space-x":[{"space-x":w()}],"space-x-reverse":[`space-x-reverse`],"space-y":[{"space-y":w()}],"space-y-reverse":[`space-y-reverse`],size:[{size:ie()}],"inline-size":[{inline:[`auto`,...k()]}],"min-inline-size":[{"min-inline":[`auto`,...k()]}],"max-inline-size":[{"max-inline":[`none`,...k()]}],"block-size":[{block:[`auto`,...A()]}],"min-block-size":[{"min-block":[`auto`,...A()]}],"max-block-size":[{"max-block":[`none`,...A()]}],w:[{w:[s,`screen`,...ie()]}],"min-w":[{"min-w":[s,`screen`,`none`,...ie()]}],"max-w":[{"max-w":[s,`screen`,`none`,`prose`,{screen:[o]},...ie()]}],h:[{h:[`screen`,`lh`,...ie()]}],"min-h":[{"min-h":[`screen`,`lh`,`none`,...ie()]}],"max-h":[{"max-h":[`screen`,`lh`,...ie()]}],"font-size":[{text:[`base`,n,uo,ro]}],"font-smoothing":[`antialiased`,`subpixel-antialiased`],"font-style":[`italic`,`not-italic`],"font-weight":[{font:[r,go,ao]}],"font-stretch":[{"font-stretch":[`ultra-condensed`,`extra-condensed`,`condensed`,`semi-condensed`,`normal`,`semi-expanded`,`expanded`,`extra-expanded`,`ultra-expanded`,Ja,q]}],"font-family":[{font:[fo,oo,t]}],"font-features":[{"font-features":[q]}],"fvn-normal":[`normal-nums`],"fvn-ordinal":[`ordinal`],"fvn-slashed-zero":[`slashed-zero`],"fvn-figure":[`lining-nums`,`oldstyle-nums`],"fvn-spacing":[`proportional-nums`,`tabular-nums`],"fvn-fraction":[`diagonal-fractions`,`stacked-fractions`],tracking:[{tracking:[i,J,q]}],"line-clamp":[{"line-clamp":[K,`none`,J,io]}],leading:[{leading:[a,...w()]}],"list-image":[{"list-image":[`none`,J,q]}],"list-style-position":[{list:[`inside`,`outside`]}],"list-style-type":[{list:[`disc`,`decimal`,`none`,J,q]}],"text-alignment":[{text:[`left`,`center`,`right`,`justify`,`start`,`end`]}],"placeholder-color":[{placeholder:j()}],"text-color":[{text:j()}],"text-decoration":[`underline`,`overline`,`line-through`,`no-underline`],"text-decoration-style":[{decoration:[...ce(),`wavy`]}],"text-decoration-thickness":[{decoration:[K,`from-font`,`auto`,J,ro]}],"text-decoration-color":[{decoration:j()}],"underline-offset":[{"underline-offset":[K,`auto`,J,q]}],"text-transform":[`uppercase`,`lowercase`,`capitalize`,`normal-case`],"text-overflow":[`truncate`,`text-ellipsis`,`text-clip`],"text-wrap":[{text:[`wrap`,`nowrap`,`balance`,`pretty`]}],indent:[{indent:w()}],"vertical-align":[{align:[`baseline`,`top`,`middle`,`bottom`,`text-top`,`text-bottom`,`sub`,`super`,J,q]}],whitespace:[{whitespace:[`normal`,`nowrap`,`pre`,`pre-line`,`pre-wrap`,`break-spaces`]}],break:[{break:[`normal`,`words`,`all`,`keep`]}],wrap:[{wrap:[`break-word`,`anywhere`,`normal`]}],hyphens:[{hyphens:[`none`,`manual`,`auto`]}],content:[{content:[`none`,J,q]}],"bg-attachment":[{bg:[`fixed`,`local`,`scroll`]}],"bg-clip":[{"bg-clip":[`border`,`padding`,`content`,`text`]}],"bg-origin":[{"bg-origin":[`border`,`padding`,`content`]}],"bg-position":[{bg:ae()}],"bg-repeat":[{bg:oe()}],"bg-size":[{bg:M()}],"bg-image":[{bg:[`none`,{linear:[{to:[`t`,`tr`,`r`,`br`,`b`,`bl`,`l`,`tl`]},qa,J,q],radial:[``,J,q],conic:[qa,J,q]},ho,co]}],"bg-color":[{bg:j()}],"gradient-from-pos":[{from:se()}],"gradient-via-pos":[{via:se()}],"gradient-to-pos":[{to:se()}],"gradient-from":[{from:j()}],"gradient-via":[{via:j()}],"gradient-to":[{to:j()}],rounded:[{rounded:N()}],"rounded-s":[{"rounded-s":N()}],"rounded-e":[{"rounded-e":N()}],"rounded-t":[{"rounded-t":N()}],"rounded-r":[{"rounded-r":N()}],"rounded-b":[{"rounded-b":N()}],"rounded-l":[{"rounded-l":N()}],"rounded-ss":[{"rounded-ss":N()}],"rounded-se":[{"rounded-se":N()}],"rounded-ee":[{"rounded-ee":N()}],"rounded-es":[{"rounded-es":N()}],"rounded-tl":[{"rounded-tl":N()}],"rounded-tr":[{"rounded-tr":N()}],"rounded-br":[{"rounded-br":N()}],"rounded-bl":[{"rounded-bl":N()}],"border-w":[{border:P()}],"border-w-x":[{"border-x":P()}],"border-w-y":[{"border-y":P()}],"border-w-s":[{"border-s":P()}],"border-w-e":[{"border-e":P()}],"border-w-bs":[{"border-bs":P()}],"border-w-be":[{"border-be":P()}],"border-w-t":[{"border-t":P()}],"border-w-r":[{"border-r":P()}],"border-w-b":[{"border-b":P()}],"border-w-l":[{"border-l":P()}],"divide-x":[{"divide-x":P()}],"divide-x-reverse":[`divide-x-reverse`],"divide-y":[{"divide-y":P()}],"divide-y-reverse":[`divide-y-reverse`],"border-style":[{border:[...ce(),`hidden`,`none`]}],"divide-style":[{divide:[...ce(),`hidden`,`none`]}],"border-color":[{border:j()}],"border-color-x":[{"border-x":j()}],"border-color-y":[{"border-y":j()}],"border-color-s":[{"border-s":j()}],"border-color-e":[{"border-e":j()}],"border-color-bs":[{"border-bs":j()}],"border-color-be":[{"border-be":j()}],"border-color-t":[{"border-t":j()}],"border-color-r":[{"border-r":j()}],"border-color-b":[{"border-b":j()}],"border-color-l":[{"border-l":j()}],"divide-color":[{divide:j()}],"outline-style":[{outline:[...ce(),`none`,`hidden`]}],"outline-offset":[{"outline-offset":[K,J,q]}],"outline-w":[{outline:[``,K,uo,ro]}],"outline-color":[{outline:j()}],shadow:[{shadow:[``,`none`,u,Y,lo]}],"shadow-color":[{shadow:j()}],"inset-shadow":[{"inset-shadow":[`none`,d,Y,lo]}],"inset-shadow-color":[{"inset-shadow":j()}],"ring-w":[{ring:P()}],"ring-w-inset":[`ring-inset`],"ring-color":[{ring:j()}],"ring-offset-w":[{"ring-offset":[K,ro]}],"ring-offset-color":[{"ring-offset":j()}],"inset-ring-w":[{"inset-ring":P()}],"inset-ring-color":[{"inset-ring":j()}],"text-shadow":[{"text-shadow":[`none`,f,Y,lo]}],"text-shadow-color":[{"text-shadow":j()}],opacity:[{opacity:[K,J,q]}],"mix-blend":[{"mix-blend":[...le(),`plus-darker`,`plus-lighter`]}],"bg-blend":[{"bg-blend":le()}],"mask-clip":[{"mask-clip":[`border`,`padding`,`content`,`fill`,`stroke`,`view`]},`mask-no-clip`],"mask-composite":[{mask:[`add`,`subtract`,`intersect`,`exclude`]}],"mask-image-linear-pos":[{"mask-linear":[K]}],"mask-image-linear-from-pos":[{"mask-linear-from":F()}],"mask-image-linear-to-pos":[{"mask-linear-to":F()}],"mask-image-linear-from-color":[{"mask-linear-from":j()}],"mask-image-linear-to-color":[{"mask-linear-to":j()}],"mask-image-t-from-pos":[{"mask-t-from":F()}],"mask-image-t-to-pos":[{"mask-t-to":F()}],"mask-image-t-from-color":[{"mask-t-from":j()}],"mask-image-t-to-color":[{"mask-t-to":j()}],"mask-image-r-from-pos":[{"mask-r-from":F()}],"mask-image-r-to-pos":[{"mask-r-to":F()}],"mask-image-r-from-color":[{"mask-r-from":j()}],"mask-image-r-to-color":[{"mask-r-to":j()}],"mask-image-b-from-pos":[{"mask-b-from":F()}],"mask-image-b-to-pos":[{"mask-b-to":F()}],"mask-image-b-from-color":[{"mask-b-from":j()}],"mask-image-b-to-color":[{"mask-b-to":j()}],"mask-image-l-from-pos":[{"mask-l-from":F()}],"mask-image-l-to-pos":[{"mask-l-to":F()}],"mask-image-l-from-color":[{"mask-l-from":j()}],"mask-image-l-to-color":[{"mask-l-to":j()}],"mask-image-x-from-pos":[{"mask-x-from":F()}],"mask-image-x-to-pos":[{"mask-x-to":F()}],"mask-image-x-from-color":[{"mask-x-from":j()}],"mask-image-x-to-color":[{"mask-x-to":j()}],"mask-image-y-from-pos":[{"mask-y-from":F()}],"mask-image-y-to-pos":[{"mask-y-to":F()}],"mask-image-y-from-color":[{"mask-y-from":j()}],"mask-image-y-to-color":[{"mask-y-to":j()}],"mask-image-radial":[{"mask-radial":[J,q]}],"mask-image-radial-from-pos":[{"mask-radial-from":F()}],"mask-image-radial-to-pos":[{"mask-radial-to":F()}],"mask-image-radial-from-color":[{"mask-radial-from":j()}],"mask-image-radial-to-color":[{"mask-radial-to":j()}],"mask-image-radial-shape":[{"mask-radial":[`circle`,`ellipse`]}],"mask-image-radial-size":[{"mask-radial":[{closest:[`side`,`corner`],farthest:[`side`,`corner`]}]}],"mask-image-radial-pos":[{"mask-radial-at":b()}],"mask-image-conic-pos":[{"mask-conic":[K]}],"mask-image-conic-from-pos":[{"mask-conic-from":F()}],"mask-image-conic-to-pos":[{"mask-conic-to":F()}],"mask-image-conic-from-color":[{"mask-conic-from":j()}],"mask-image-conic-to-color":[{"mask-conic-to":j()}],"mask-mode":[{mask:[`alpha`,`luminance`,`match`]}],"mask-origin":[{"mask-origin":[`border`,`padding`,`content`,`fill`,`stroke`,`view`]}],"mask-position":[{mask:ae()}],"mask-repeat":[{mask:oe()}],"mask-size":[{mask:M()}],"mask-type":[{"mask-type":[`alpha`,`luminance`]}],"mask-image":[{mask:[`none`,J,q]}],filter:[{filter:[``,`none`,J,q]}],blur:[{blur:ue()}],brightness:[{brightness:[K,J,q]}],contrast:[{contrast:[K,J,q]}],"drop-shadow":[{"drop-shadow":[``,`none`,p,Y,lo]}],"drop-shadow-color":[{"drop-shadow":j()}],grayscale:[{grayscale:[``,K,J,q]}],"hue-rotate":[{"hue-rotate":[K,J,q]}],invert:[{invert:[``,K,J,q]}],saturate:[{saturate:[K,J,q]}],sepia:[{sepia:[``,K,J,q]}],"backdrop-filter":[{"backdrop-filter":[``,`none`,J,q]}],"backdrop-blur":[{"backdrop-blur":ue()}],"backdrop-brightness":[{"backdrop-brightness":[K,J,q]}],"backdrop-contrast":[{"backdrop-contrast":[K,J,q]}],"backdrop-grayscale":[{"backdrop-grayscale":[``,K,J,q]}],"backdrop-hue-rotate":[{"backdrop-hue-rotate":[K,J,q]}],"backdrop-invert":[{"backdrop-invert":[``,K,J,q]}],"backdrop-opacity":[{"backdrop-opacity":[K,J,q]}],"backdrop-saturate":[{"backdrop-saturate":[K,J,q]}],"backdrop-sepia":[{"backdrop-sepia":[``,K,J,q]}],"border-collapse":[{border:[`collapse`,`separate`]}],"border-spacing":[{"border-spacing":w()}],"border-spacing-x":[{"border-spacing-x":w()}],"border-spacing-y":[{"border-spacing-y":w()}],"table-layout":[{table:[`auto`,`fixed`]}],caption:[{caption:[`top`,`bottom`]}],transition:[{transition:[``,`all`,`colors`,`opacity`,`shadow`,`transform`,`none`,J,q]}],"transition-behavior":[{transition:[`normal`,`discrete`]}],duration:[{duration:[K,`initial`,J,q]}],ease:[{ease:[`linear`,`initial`,_,J,q]}],delay:[{delay:[K,J,q]}],animate:[{animate:[`none`,v,J,q]}],backface:[{backface:[`hidden`,`visible`]}],perspective:[{perspective:[h,J,q]}],"perspective-origin":[{"perspective-origin":x()}],rotate:[{rotate:de()}],"rotate-x":[{"rotate-x":de()}],"rotate-y":[{"rotate-y":de()}],"rotate-z":[{"rotate-z":de()}],scale:[{scale:fe()}],"scale-x":[{"scale-x":fe()}],"scale-y":[{"scale-y":fe()}],"scale-z":[{"scale-z":fe()}],"scale-3d":[`scale-3d`],skew:[{skew:pe()}],"skew-x":[{"skew-x":pe()}],"skew-y":[{"skew-y":pe()}],transform:[{transform:[J,q,``,`none`,`gpu`,`cpu`]}],"transform-origin":[{origin:x()}],"transform-style":[{transform:[`3d`,`flat`]}],translate:[{translate:me()}],"translate-x":[{"translate-x":me()}],"translate-y":[{"translate-y":me()}],"translate-z":[{"translate-z":me()}],"translate-none":[`translate-none`],accent:[{accent:j()}],appearance:[{appearance:[`none`,`auto`]}],"caret-color":[{caret:j()}],"color-scheme":[{scheme:[`normal`,`dark`,`light`,`light-dark`,`only-dark`,`only-light`]}],cursor:[{cursor:[`auto`,`default`,`pointer`,`wait`,`text`,`move`,`help`,`not-allowed`,`none`,`context-menu`,`progress`,`cell`,`crosshair`,`vertical-text`,`alias`,`copy`,`no-drop`,`grab`,`grabbing`,`all-scroll`,`col-resize`,`row-resize`,`n-resize`,`e-resize`,`s-resize`,`w-resize`,`ne-resize`,`nw-resize`,`se-resize`,`sw-resize`,`ew-resize`,`ns-resize`,`nesw-resize`,`nwse-resize`,`zoom-in`,`zoom-out`,J,q]}],"field-sizing":[{"field-sizing":[`fixed`,`content`]}],"pointer-events":[{"pointer-events":[`auto`,`none`]}],resize:[{resize:[`none`,``,`y`,`x`]}],"scroll-behavior":[{scroll:[`auto`,`smooth`]}],"scroll-m":[{"scroll-m":w()}],"scroll-mx":[{"scroll-mx":w()}],"scroll-my":[{"scroll-my":w()}],"scroll-ms":[{"scroll-ms":w()}],"scroll-me":[{"scroll-me":w()}],"scroll-mbs":[{"scroll-mbs":w()}],"scroll-mbe":[{"scroll-mbe":w()}],"scroll-mt":[{"scroll-mt":w()}],"scroll-mr":[{"scroll-mr":w()}],"scroll-mb":[{"scroll-mb":w()}],"scroll-ml":[{"scroll-ml":w()}],"scroll-p":[{"scroll-p":w()}],"scroll-px":[{"scroll-px":w()}],"scroll-py":[{"scroll-py":w()}],"scroll-ps":[{"scroll-ps":w()}],"scroll-pe":[{"scroll-pe":w()}],"scroll-pbs":[{"scroll-pbs":w()}],"scroll-pbe":[{"scroll-pbe":w()}],"scroll-pt":[{"scroll-pt":w()}],"scroll-pr":[{"scroll-pr":w()}],"scroll-pb":[{"scroll-pb":w()}],"scroll-pl":[{"scroll-pl":w()}],"snap-align":[{snap:[`start`,`end`,`center`,`align-none`]}],"snap-stop":[{snap:[`normal`,`always`]}],"snap-type":[{snap:[`none`,`x`,`y`,`both`]}],"snap-strictness":[{snap:[`mandatory`,`proximity`]}],touch:[{touch:[`auto`,`none`,`manipulation`]}],"touch-x":[{"touch-pan":[`x`,`left`,`right`]}],"touch-y":[{"touch-pan":[`y`,`up`,`down`]}],"touch-pz":[`touch-pinch-zoom`],select:[{select:[`none`,`text`,`all`,`auto`]}],"will-change":[{"will-change":[`auto`,`scroll`,`contents`,`transform`,J,q]}],fill:[{fill:[`none`,...j()]}],"stroke-w":[{stroke:[K,uo,ro,io]}],stroke:[{stroke:[`none`,...j()]}],"forced-color-adjust":[{"forced-color-adjust":[`auto`,`none`]}]},conflictingClassGroups:{overflow:[`overflow-x`,`overflow-y`],overscroll:[`overscroll-x`,`overscroll-y`],inset:[`inset-x`,`inset-y`,`inset-bs`,`inset-be`,`start`,`end`,`top`,`right`,`bottom`,`left`],"inset-x":[`right`,`left`],"inset-y":[`top`,`bottom`],flex:[`basis`,`grow`,`shrink`],gap:[`gap-x`,`gap-y`],p:[`px`,`py`,`ps`,`pe`,`pbs`,`pbe`,`pt`,`pr`,`pb`,`pl`],px:[`pr`,`pl`],py:[`pt`,`pb`],m:[`mx`,`my`,`ms`,`me`,`mbs`,`mbe`,`mt`,`mr`,`mb`,`ml`],mx:[`mr`,`ml`],my:[`mt`,`mb`],size:[`w`,`h`],"font-size":[`leading`],"fvn-normal":[`fvn-ordinal`,`fvn-slashed-zero`,`fvn-figure`,`fvn-spacing`,`fvn-fraction`],"fvn-ordinal":[`fvn-normal`],"fvn-slashed-zero":[`fvn-normal`],"fvn-figure":[`fvn-normal`],"fvn-spacing":[`fvn-normal`],"fvn-fraction":[`fvn-normal`],"line-clamp":[`display`,`overflow`],rounded:[`rounded-s`,`rounded-e`,`rounded-t`,`rounded-r`,`rounded-b`,`rounded-l`,`rounded-ss`,`rounded-se`,`rounded-ee`,`rounded-es`,`rounded-tl`,`rounded-tr`,`rounded-br`,`rounded-bl`],"rounded-s":[`rounded-ss`,`rounded-es`],"rounded-e":[`rounded-se`,`rounded-ee`],"rounded-t":[`rounded-tl`,`rounded-tr`],"rounded-r":[`rounded-tr`,`rounded-br`],"rounded-b":[`rounded-br`,`rounded-bl`],"rounded-l":[`rounded-tl`,`rounded-bl`],"border-spacing":[`border-spacing-x`,`border-spacing-y`],"border-w":[`border-w-x`,`border-w-y`,`border-w-s`,`border-w-e`,`border-w-bs`,`border-w-be`,`border-w-t`,`border-w-r`,`border-w-b`,`border-w-l`],"border-w-x":[`border-w-r`,`border-w-l`],"border-w-y":[`border-w-t`,`border-w-b`],"border-color":[`border-color-x`,`border-color-y`,`border-color-s`,`border-color-e`,`border-color-bs`,`border-color-be`,`border-color-t`,`border-color-r`,`border-color-b`,`border-color-l`],"border-color-x":[`border-color-r`,`border-color-l`],"border-color-y":[`border-color-t`,`border-color-b`],translate:[`translate-x`,`translate-y`,`translate-none`],"translate-none":[`translate`,`translate-x`,`translate-y`,`translate-z`],"scroll-m":[`scroll-mx`,`scroll-my`,`scroll-ms`,`scroll-me`,`scroll-mbs`,`scroll-mbe`,`scroll-mt`,`scroll-mr`,`scroll-mb`,`scroll-ml`],"scroll-mx":[`scroll-mr`,`scroll-ml`],"scroll-my":[`scroll-mt`,`scroll-mb`],"scroll-p":[`scroll-px`,`scroll-py`,`scroll-ps`,`scroll-pe`,`scroll-pbs`,`scroll-pbe`,`scroll-pt`,`scroll-pr`,`scroll-pb`,`scroll-pl`],"scroll-px":[`scroll-pr`,`scroll-pl`],"scroll-py":[`scroll-pt`,`scroll-pb`],touch:[`touch-x`,`touch-y`,`touch-pz`],"touch-x":[`touch`],"touch-y":[`touch`],"touch-pz":[`touch`]},conflictingClassGroupModifiers:{"font-size":[`leading`]},orderSensitiveModifiers:[`*`,`**`,`after`,`backdrop`,`before`,`details-content`,`file`,`first-letter`,`first-line`,`marker`,`placeholder`,`selection`]}});function Do(...e){return Eo(ra(e))}var Oo=oa(`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0`,{variants:{variant:{default:`bg-primary text-primary-foreground shadow hover:bg-primary/90`,destructive:`bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90`,outline:`border border-input bg-transparent shadow-sm hover:bg-accent hover:text-accent-foreground`,secondary:`bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80`,ghost:`hover:bg-accent hover:text-accent-foreground`,link:`text-primary underline-offset-4 hover:underline`},size:{default:`h-9 px-4 py-2`,sm:`h-8 rounded-md px-3 text-xs`,lg:`h-10 rounded-md px-8`,icon:`h-9 w-9`}},defaultVariants:{variant:`default`,size:`default`}}),ko=_.forwardRef(({className:e,variant:t,size:n,asChild:r=!1,...i},a)=>(0,B.jsx)(r?Xi:`button`,{className:Do(Oo({variant:t,size:n,className:e})),ref:a,...i}));ko.displayName=`Button`,new URL(`/native/exact-api/product-handoffs/insureiq/callback`,location.origin).href;var Ao=`https://insureiq.rosieai.tech/`;function jo(){return(0,B.jsx)(Wi,{icon:Nr,title:`Continue to InsureIQ`,subtitle:`Start sign-in from InsureIQ.`,children:(0,B.jsxs)(`div`,{className:`space-y-4`,children:[(0,B.jsx)(`p`,{children:`Open InsureIQ to sign in or create an account with Rosie Core.`}),(0,B.jsx)(ko,{asChild:!0,className:`w-full`,children:(0,B.jsx)(`a`,{href:Ao,children:`Open InsureIQ`})})]})})}var Mo=Object.freeze({appId:`6aeabe88ef37542746e10df3`,token:null,functionsVersion:void 0,appBaseUrl:location.origin}),No={read:`view`,create:`create`,update:`edit`,delete:`delete`},Po=6;function Fo(e){let t=new Map,n=[],r=[];for(let i of e)i.kind===`entity`&&i.entity?(t.has(i.entity)||t.set(i.entity,[]),t.get(i.entity).push(i.operation)):i.kind===`agent`?n.push(i):r.push(i);return{data:[...t].map(([e,t])=>({entity:e,operations:Object.keys(No).filter(e=>t.includes(e))})),agents:n,actions:r}}var Io=e=>e.split(/[_-]+/).filter(Boolean).map(e=>e[0].toUpperCase()+e.slice(1)).join(` `)||e;function Lo({operations:e}){return(0,B.jsxs)(B.Fragment,{children:[e.map((t,n)=>{let r=No[t],i=n===0?``:n===e.length-1?` and `:`, `;return(0,B.jsxs)(_.Fragment,{children:[i,(0,B.jsx)(`span`,{className:t===`delete`?`font-medium text-destructive`:void 0,children:n===0?r[0].toUpperCase()+r.slice(1):r})]},t)}),` `,`records`]})}function Ro({title:e,children:t}){return(0,B.jsxs)(`section`,{children:[(0,B.jsx)(`h3`,{className:`text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2`,children:e}),(0,B.jsx)(`ul`,{className:`divide-y divide-border rounded-lg border border-border`,children:t})]})}function zo({title:e,children:t}){return(0,B.jsxs)(`li`,{className:`flex flex-col gap-0.5 px-3 py-2`,children:[(0,B.jsx)(`span`,{className:`font-medium text-foreground`,children:e}),t&&(0,B.jsx)(`span`,{className:`text-muted-foreground`,children:t})]})}function Bo(){let e=new URLSearchParams(window.location.search).get(`ctx`),[t,n]=(0,_.useState)(null),[r,i]=(0,_.useState)(!0),[a,o]=(0,_.useState)(!1),[s,c]=(0,_.useState)(``),[l,u]=(0,_.useState)(``),[d,f]=(0,_.useState)(``),[p,m]=(0,_.useState)(!1);(0,_.useEffect)(()=>{(async()=>{let t=!1;try{if(!e){u(`This authorization link is invalid or has expired.`);return}let r={};Mo.token&&(r.Authorization=`Bearer `+Mo.token);let i=await fetch(`/native/exact-api/mcp/consent-info?handle=${encodeURIComponent(e)}`,{credentials:`include`,headers:r});if(!i.ok){u(`This authorization link is invalid or has expired.`);return}let a=await i.json();if(!a.authenticated){let n=window.location.pathname+`?ctx=`+encodeURIComponent(e),r=encodeURIComponent(n);t=!0,window.location.href=(a.login_path||`/login`)+`?returnTo=`+r+`&from_url=`+r;return}n(a)}catch{u(`Could not load this authorization request. Please try again.`)}finally{t||i(!1)}})()},[e]);let h=async n=>{o(!0),u(``);try{let r={"Content-Type":`application/json`};Mo.token&&(r.Authorization=`Bearer `+Mo.token);let i=await fetch(`/native/exact-api/mcp/authorize-grant`,{method:`POST`,credentials:`include`,headers:r,body:JSON.stringify({ctx:e,action:n})});if(!i.ok){if(i.status===401){let n=window.location.pathname+`?ctx=`+encodeURIComponent(e),r=encodeURIComponent(n);window.location.href=(t&&t.login_path||`/login`)+`?returnTo=`+r+`&from_url=`+r;return}if([400,403,404,409].includes(i.status)){let e=``;try{e=(await i.json()).detail}catch{}f(e||`This authorization can no longer be completed. Reconnect from your AI client to try again.`),o(!1);return}throw Error(`Could not complete authorization. Please try again.`)}let a=await i.json();window.location.href=a.redirect_url,/^https?:/i.test(a.redirect_url)||(c(n),o(!1))}catch(e){u(e.message),o(!1)}};if(r)return(0,B.jsx)(Wi,{icon:Nr,title:`Authorize access`,children:(0,B.jsxs)(`div`,{className:`flex items-center justify-center py-6 text-muted-foreground`,children:[(0,B.jsx)(vr,{className:`w-5 h-5 mr-2 animate-spin`,"aria-hidden":`true`}),`Loading…`]})});let g=t&&t.client_name||`An AI client`,v=t&&t.app_name||`this app`;if(s)return(0,B.jsx)(Wi,{icon:Nr,title:s===`approve`?`Access granted`:`Access denied`,subtitle:`You can return to ${g} and close this window.`});if(d)return(0,B.jsx)(Wi,{icon:Nr,title:`Reconnect required`,children:(0,B.jsx)(`div`,{className:`p-3 rounded-lg bg-destructive/10 text-destructive text-sm`,children:d})});if(l&&!t)return(0,B.jsx)(Wi,{icon:Nr,title:`Authorize access`,children:(0,B.jsx)(`div`,{className:`p-3 rounded-lg bg-destructive/10 text-destructive text-sm`,children:l})});let y=Array.isArray(t.tools)?t.tools:[],{data:b,agents:x,actions:S}=Fo(y);return(0,B.jsxs)(Wi,{icon:Nr,title:`Authorize access`,subtitle:`${g} wants to access ${v} on your behalf`,children:[l&&(0,B.jsx)(`div`,{className:`mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm`,children:l}),(0,B.jsx)(`p`,{className:`text-sm font-medium text-foreground mb-3`,children:y.length?`${g} will be able to:`:`No tools requested`}),y.length>0&&(0,B.jsxs)(`div`,{className:`space-y-4 text-sm mb-6`,children:[b.length>0&&(0,B.jsxs)(Ro,{title:`Data (${b.length})`,children:[(p?b:b.slice(0,Po)).map(({entity:e,operations:t})=>(0,B.jsx)(zo,{title:e,children:(0,B.jsx)(Lo,{operations:t})},e)),b.length>Po&&(0,B.jsx)(`li`,{className:`px-3 py-2`,children:(0,B.jsx)(`button`,{type:`button`,className:`text-sm font-medium text-primary hover:underline`,onClick:()=>m(e=>!e),children:p?`Show less`:`Show all ${b.length}`})})]}),x.length>0&&(0,B.jsx)(Ro,{title:`Agents`,children:x.map(e=>(0,B.jsx)(zo,{title:e.agent?Io(e.agent):e.title||e.name,children:e.description},e.name))}),S.length>0&&(0,B.jsx)(Ro,{title:`Actions`,children:S.map(e=>(0,B.jsx)(zo,{title:e.title||e.name,children:e.description},e.name))})]}),(0,B.jsxs)(`div`,{className:`flex gap-3`,children:[(0,B.jsx)(ko,{variant:`outline`,className:`flex-1 h-12 font-medium`,disabled:a,onClick:()=>h(`deny`),children:`Deny`}),(0,B.jsxs)(ko,{className:`flex-1 h-12 font-medium`,disabled:a,onClick:()=>h(`approve`),children:[a?(0,B.jsx)(vr,{className:`w-4 h-4 mr-2 animate-spin`}):null,`Approve`]})]})]})}(0,v.createRoot)(document.getElementById(`root`)).render((0,B.jsx)(wn,{children:(0,B.jsxs)(Bt,{children:[(0,B.jsx)(Rt,{path:`/`,element:(0,B.jsx)(pi,{})}),(0,B.jsx)(Rt,{path:`/marketplace`,element:(0,B.jsx)(xi,{})}),(0,B.jsx)(Rt,{path:`/api-store`,element:(0,B.jsx)(Ii,{})}),(0,B.jsx)(Rt,{path:`/services/abracadabra`,element:(0,B.jsx)(Ri,{})}),(0,B.jsx)(Rt,{path:`/privacy`,element:(0,B.jsx)(Vi,{})}),(0,B.jsx)(Rt,{path:`/terms`,element:(0,B.jsx)(Ui,{})}),(0,B.jsx)(Rt,{path:`/customer/login`,element:(0,B.jsx)(jo,{})}),(0,B.jsx)(Rt,{path:`/customer/consent`,element:(0,B.jsx)(jo,{})}),(0,B.jsx)(Rt,{path:`/oauth/consent`,element:(0,B.jsx)(Bo,{})})]})}));