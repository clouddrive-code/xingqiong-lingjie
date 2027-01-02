/* 《星穹灵界》单机版老内核 polyfill：安卓 5.0 自带 WebView（Chrome 37-44 量级）
   缺失的 ES2016+ 内置对象补齐。只补缺失项，现代内核零影响。 */
(function () {
  var g = typeof window !== "undefined" ? window : this;
  if (!g.globalThis) g.globalThis = g;
  if (!g.queueMicrotask) g.queueMicrotask = function (cb) { Promise.resolve().then(cb); };
  if (!g.structuredClone) g.structuredClone = function (v) { return v === undefined ? v : JSON.parse(JSON.stringify(v)); };
  if (g.crypto && !g.crypto.randomUUID) {
    g.crypto.randomUUID = function () {
      var b = new Uint8Array(16);
      if (g.crypto.getRandomValues) g.crypto.getRandomValues(b);
      else for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
      b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
      var h = []; for (var j = 0; j < 16; j++) h.push((b[j] + 256).toString(16).slice(1));
      return h.slice(0, 4).join("") + "-" + h.slice(4, 6).join("") + "-" + h.slice(6, 8).join("") + "-" + h.slice(8, 10).join("") + "-" + h.slice(10).join("");
    };
  }
  if (typeof g.AbortController === "undefined") {
    g.AbortController = function () {
      var listeners = [];
      this.signal = {
        aborted: false,
        addEventListener: function (t, fn) { if (t === "abort") listeners.push(fn); },
        removeEventListener: function (t, fn) { listeners = listeners.filter(function (f) { return f !== fn; }); },
        _fire: function () { listeners.slice().forEach(function (f) { try { f(); } catch (e) {} }); }
      };
      this.abort = function () { this.signal.aborted = true; this.signal._fire(); };
    };
  }
  function def(obj, name, fn) { if (!obj[name]) Object.defineProperty(obj, name, { value: fn, writable: true, configurable: true }); }
  def(Object, "assign", function (t) {
    if (t == null) throw new TypeError("Object.assign target");
    var to = Object(t);
    for (var i = 1; i < arguments.length; i++) {
      var s = arguments[i]; if (s == null) continue;
      for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k)) to[k] = s[k];
    }
    return to;
  });
  def(Object, "values", function (o) { return Object.keys(o).map(function (k) { return o[k]; }); });
  def(Object, "entries", function (o) { return Object.keys(o).map(function (k) { return [k, o[k]]; }); });
  def(Object, "fromEntries", function (it) { var o = {}; it.forEach(function (p) { o[p[0]] = p[1]; }); return o; });
  def(Object, "hasOwn", function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); });
  def(Object, "getOwnPropertyDescriptors", function (o) {
    var r = {}; Object.getOwnPropertyNames(o).forEach(function (k) { r[k] = Object.getOwnPropertyDescriptor(o, k); });
    if (Object.getOwnPropertySymbols) Object.getOwnPropertySymbols(o).forEach(function (s) { r[s] = Object.getOwnPropertyDescriptor(o, s); });
    return r;
  });
  def(Array, "from", function (src, mapFn, thisArg) {
    var arr = [];
    if (src == null) return arr;
    if (typeof Symbol !== "undefined" && src[Symbol.iterator]) {
      var it = src[Symbol.iterator](), step;
      while (!(step = it.next()).done) arr.push(mapFn ? mapFn.call(thisArg, step.value, arr.length) : step.value);
      return arr;
    }
    var len = Math.max(0, Math.min(src.length || 0, 4294967295));
    for (var i = 0; i < len; i++) arr.push(mapFn ? mapFn.call(thisArg, src[i], i) : src[i]);
    return arr;
  });
  def(Array.prototype, "includes", function (v, from) {
    var len = this.length, i = from < 0 ? Math.max(len + from, 0) : (from || 0);
    for (; i < len; i++) if (this[i] === v || (this[i] !== this[i] && v !== v)) return true;
    return false;
  });
  def(Array.prototype, "find", function (fn, thisArg) {
    for (var i = 0; i < this.length; i++) if (fn.call(thisArg, this[i], i, this)) return this[i];
    return undefined;
  });
  def(Array.prototype, "findIndex", function (fn, thisArg) {
    for (var i = 0; i < this.length; i++) if (fn.call(thisArg, this[i], i, this)) return i;
    return -1;
  });
  def(Array.prototype, "fill", function (v, start, end) {
    var len = this.length, s = start < 0 ? Math.max(len + start, 0) : Math.min(start || 0, len);
    var e = end === undefined ? len : end < 0 ? Math.max(len + end, 0) : Math.min(end, len);
    for (var i = s; i < e; i++) this[i] = v;
    return this;
  });
  def(Array.prototype, "flat", function (depth) {
    var d = depth === undefined ? 1 : depth, out = [];
    (function walk(a, dd) { a.forEach(function (x) { if (Array.isArray(x) && dd > 0) walk(x, dd - 1); else out.push(x); }); })(this, d);
    return out;
  });
  def(Array.prototype, "flatMap", function (fn, thisArg) {
    return this.map(fn, thisArg).flat ? this.map(fn, thisArg).flat(1) : [].concat.apply([], this.map(fn, thisArg));
  });
  def(Array.prototype, "at", function (n) { return this[n < 0 ? this.length + n : n]; });
  def(String.prototype, "includes", function (s, pos) { return this.indexOf(s, pos || 0) !== -1; });
  def(String.prototype, "startsWith", function (s, pos) { return this.substr(pos || 0, s.length) === s; });
  def(String.prototype, "endsWith", function (s, len) {
    var end = len === undefined ? this.length : Math.min(len, this.length);
    return this.substr(end - s.length, s.length) === s;
  });
  def(String.prototype, "repeat", function (n) {
    var s = "", str = String(this); n = Math.floor(n) || 0;
    while (n > 0) { if (n & 1) s += str; n >>= 1; str += str; }
    return s;
  });
  def(String.prototype, "padStart", function (len, pad) {
    var s = String(this); pad = pad === undefined ? " " : String(pad);
    if (s.length >= len || pad === "") return s;
    var fill = "";
    while (fill.length < len - s.length) fill += pad;
    return fill.slice(0, len - s.length) + s;
  });
  def(String.prototype, "padEnd", function (len, pad) {
    var s = String(this); pad = pad === undefined ? " " : String(pad);
    while (s.length < len) s += pad;
    return s.slice(0, Math.max(len, String(this).length));
  });
  def(String.prototype, "replaceAll", function (search, repl) {
    if (search instanceof RegExp) return this.replace(search, repl);
    return this.split(String(search)).join(String(repl));
  });
  def(Number, "isNaN", function (v) { return v !== v; });
  def(Number, "isFinite", function (v) { return typeof v === "number" && isFinite(v); });
  def(Number, "isInteger", function (v) { return typeof v === "number" && isFinite(v) && Math.floor(v) === v; });
  if (typeof Promise !== "undefined") {
    def(Promise.prototype, "finally", function (cb) {
      var P = this.constructor;
      return this.then(function (v) { return P.resolve(cb()).then(function () { return v; }); },
        function (e) { return P.resolve(cb()).then(function () { throw e; }); });
    });
    def(Promise, "allSettled", function (it) {
      return Promise.all(Array.from(it).map(function (p) {
        return Promise.resolve(p).then(function (v) { return { status: "fulfilled", value: v }; },
          function (r) { return { status: "rejected", reason: r }; });
      }));
    });
    def(Promise, "any", function (it) {
      var arr = Array.from(it);
      return new Promise(function (resolve, reject) {
        if (!arr.length) { reject(new Error("All promises were rejected")); return; }
        var left = arr.length, errs = [];
        arr.forEach(function (p, i) {
          Promise.resolve(p).then(resolve, function (e) { errs[i] = e; if (--left === 0) reject(errs[0]); });
        });
      });
    });
  }
  if (typeof Symbol !== "undefined" && !Symbol.asyncIterator) {
    try { Symbol.asyncIterator = Symbol("Symbol.asyncIterator"); } catch (e) {}
  }

  // ── v2.0 安卓适配补强 ──
  // Blob.text（导入存档文件用，Chrome 76+）
  if (typeof Blob !== "undefined" && !Blob.prototype.text) {
    Blob.prototype.text = function () {
      var blob = this;
      return new Promise(function (resolve, reject) {
        var r = new FileReader();
        r.onload = function () { resolve(r.result); };
        r.onerror = function () { reject(r.error); };
        r.readAsText(blob);
      });
    };
  }
  if (typeof Element !== "undefined") {
    def(Element.prototype, "closest", function (sel) {
      var el = this;
      while (el && el.nodeType === 1) {
        if ((el.matches || el.webkitMatchesSelector).call(el, sel)) return el;
        el = el.parentElement;
      }
      return null;
    });
    if (!Element.prototype.matches && Element.prototype.webkitMatchesSelector) {
      Element.prototype.matches = Element.prototype.webkitMatchesSelector;
    }
    def(Element.prototype, "append", function () {
      for (var i = 0; i < arguments.length; i++) {
        var n = arguments[i];
        this.appendChild(typeof n === "string" ? document.createTextNode(n) : n);
      }
    });
    def(Element.prototype, "prepend", function () {
      for (var i = arguments.length - 1; i >= 0; i--) {
        var n = arguments[i];
        this.insertBefore(typeof n === "string" ? document.createTextNode(n) : n, this.firstChild);
      }
    });
    def(Element.prototype, "replaceChildren", function () {
      while (this.firstChild) this.removeChild(this.firstChild);
      for (var i = 0; i < arguments.length; i++) {
        var n = arguments[i];
        this.appendChild(typeof n === "string" ? document.createTextNode(n) : n);
      }
    });
    def(Element.prototype, "remove", function () {
      if (this.parentNode) this.parentNode.removeChild(this);
    });
  }
  if (typeof NodeList !== "undefined" && !NodeList.prototype.forEach) {
    NodeList.prototype.forEach = Array.prototype.forEach;
  }
  if (typeof window !== "undefined" && typeof window.CustomEvent !== "function") {
    window.CustomEvent = function (type, params) {
      params = params || {};
      var e = document.createEvent("CustomEvent");
      e.initCustomEvent(type, !!params.bubbles, !!params.cancelable, params.detail || null);
      return e;
    };
  }
})();
