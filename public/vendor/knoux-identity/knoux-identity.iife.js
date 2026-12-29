/* KNOuX Living Identity bootstrap (classic script). The runtime is the code-split ESM build at knoux-runtime.js + chunks/ and is fetched on the first mount(). */
(function () {
  var base = "/vendor/knoux-identity/";
  var runtime = null;
  function load() {
    if (!runtime) runtime = import(base + "knoux-runtime.js").then(function (m) { return m.default || m.KNOuXIdentity || m; });
    return runtime;
  }
  var api = {
    version: "1.0.0",
    mount: function (options) { return load().then(function (rt) { return rt.mount(options); }); }
  };
  window.KNOuXIdentity = api;
})();
