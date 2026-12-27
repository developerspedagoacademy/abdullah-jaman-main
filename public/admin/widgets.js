/*
 * Custom controls for the content manager, loaded after Decap CMS (see
 * index.html). Written without a build step so this folder stays plain files.
 *
 * Section order: the homepage's sections as a short list in plain English,
 * moved with the arrows and switched on or off with one button. It reads and
 * writes exactly what the standard list did: [{ key, show }, ...], so the data
 * file and the site are unchanged. If this file fails to load, the field is
 * unknown to Decap and the screen says so; nothing is ever saved wrongly.
 */
(function () {
  if (!window.CMS || !window.createClass || !window.h) return;
  var h = window.h;

  var NAMES = {
    schools: ["Schools he leads", "logos and roles"],
    message: ["His message", "a letter from him"],
    media: ["Articles", "the articles slider"],
    review: ["Review", "the review slider"],
    leadership: ["Leadership", "his roles"],
    awards: ["Awards", "recognition"],
    philosophy: ["Philosophy", "what he believes"],
    books: ["Books", "the book slider"],
    "past-events": ["Past events", "the events slider"],
    "videos-promo": ["Promo Videos", "the video slider"],
    "videos-press": ["Press and Media", "videos and press cards"],
    "videos-talkshow": ["Talkshow", "the video slider"],
    closing: ["Closing statement", "the navy band near the end"],
    contact: ["Contact invitation", "the gold band at the end"],
  };

  var BUTTON = {
    font: "600 13px system-ui,sans-serif", border: "1px solid #c9ced8", background: "#fff", color: "#1d2a44",
    borderRadius: "8px", padding: "8px 12px", cursor: "pointer", lineHeight: 1,
  };

  var SectionOrder = window.createClass({
    getList: function () {
      return this.props.value && this.props.value.size !== undefined ? this.props.value : null;
    },
    move: function (index, step) {
      var list = this.getList();
      var from = list.get(index);
      var to = list.get(index + step);
      this.props.onChange(list.set(index, to).set(index + step, from));
    },
    toggle: function (index) {
      var list = this.getList();
      this.props.onChange(list.setIn([index, "show"], !list.getIn([index, "show"])));
    },
    render: function () {
      var move = this.move.bind(this);
      var toggle = this.toggle.bind(this);
      var list = this.getList();
      if (!list || list.size === 0) {
        return h("p", { style: { color: "#5a6478" } }, "There are no sections to arrange.");
      }
      var rows = [];
      list.forEach(function (item, index) {
        var key = item.get("key");
        var on = item.get("show") !== false;
        var name = NAMES[key] || [key, ""];
        var last = index === list.size - 1;
        rows.push(
          h(
            "li",
            {
              key: key + index,
              style: {
                display: "flex", alignItems: "center", gap: "12px", padding: "10px 14px",
                marginBottom: "8px", border: "1px solid " + (on ? "#c9ced8" : "#e3e6ec"),
                borderRadius: "10px", background: on ? "#fff" : "#f4f5f8",
              },
            },
            h("span", { style: { width: "26px", color: "#7a8397", font: "600 14px system-ui,sans-serif" } }, String(index + 1)),
            h(
              "span",
              { style: { flex: "1", minWidth: 0, opacity: on ? 1 : 0.55 } },
              h("strong", { style: { font: "600 15px system-ui,sans-serif", color: "#1d2a44" } }, name[0]),
              name[1] ? h("span", { style: { marginLeft: "8px", font: "13px system-ui,sans-serif", color: "#7a8397" } }, name[1]) : null
            ),
            h(
              "button",
              {
                type: "button",
                onClick: function () { toggle(index); },
                "aria-pressed": on,
                "aria-label": (on ? "Hide " : "Show ") + name[0],
                className: "cms-order-toggle" + (on ? " is-on" : ""),
                style: Object.assign({}, BUTTON, on
                  ? { background: "#e6f4ea", borderColor: "#9fd3ae", color: "#14602e", minWidth: "72px" }
                  : { background: "#fff", color: "#7a8397", minWidth: "72px" }),
              },
              on ? "Shown" : "Hidden"
            ),
            h(
              "button",
              {
                type: "button", disabled: index === 0, className: "cms-order-move", style: BUTTON,
                "aria-label": "Move " + name[0] + " up",
                onClick: function () { move(index, -1); },
              },
              "↑"
            ),
            h(
              "button",
              {
                type: "button", disabled: last, className: "cms-order-move", style: BUTTON,
                "aria-label": "Move " + name[0] + " down",
                onClick: function () { move(index, 1); },
              },
              "↓"
            )
          )
        );
      });
      return h("ol", { id: this.props.forID, style: { listStyle: "none", margin: 0, padding: 0 }, className: "cms-order" }, rows);
    },
  });

  var Preview = window.createClass({
    render: function () { return null; },
  });

  window.CMS.registerWidget("sectionorder", SectionOrder, Preview);
})();
