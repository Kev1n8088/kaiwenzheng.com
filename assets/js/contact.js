// Contact form: loads Cloudflare Turnstile (spam check) only once someone starts using the form,
// then submits to the Worker at /api/contact without leaving the page.
(function () {
  var form = document.querySelector(".contact-form");
  if (!form) return;
  var status = form.querySelector(".form-status");
  var button = form.querySelector("button");
  var widget = null;
  var loading = false;

  function say(text, isError) {
    status.textContent = text;
    status.classList.toggle("error", !!isError);
  }

  function loadTurnstile() {
    if (loading) return;
    loading = true;
    window.kzTurnstileReady = function () {
      widget = window.turnstile.render(form.querySelector(".ts"), {
        sitekey: form.dataset.sitekey,
        theme: "light",
        size: "flexible",
      });
    };
    var s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=kzTurnstileReady";
    s.async = true;
    document.head.appendChild(s);
  }

  form.addEventListener("focusin", loadTurnstile);
  form.addEventListener("pointerenter", loadTurnstile);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    loadTurnstile();
    var data = new FormData(form);
    if (!data.get("cf-turnstile-response")) {
      say("Please wait for the spam check below to finish, then press Send again.", true);
      return;
    }
    button.disabled = true;
    say("Sending…");
    fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (res) {
        if (res.ok) {
          form.reset();
          say("Thanks, your message was sent.");
        } else {
          say(res.error || "Something went wrong. Please try again.", true);
        }
      })
      .catch(function () { say("Network error. Please try again.", true); })
      .finally(function () {
        button.disabled = false;
        if (widget !== null && window.turnstile) window.turnstile.reset(widget);
      });
  });
})();
