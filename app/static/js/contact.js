// The contact page (templates/contact.html): sends the form to /api/contact without leaving the page,
// keeps what was written if the send fails or the phone drops the tab, and keeps Send above the
// on-screen keyboard. Without this script the browser posts the form itself.
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("contact-status");
  const sent = document.getElementById("contact-sent");
  const title = document.querySelector(".head__title");
  const heading = title.textContent;
  const button = form.querySelector('[type="submit"]');
  const { message, name, email, t: token } = form.elements;
  const written = [message, name, email];
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));

  // ---------------------------------------------------------------- the draft
  // Phones drop a tab that is out of sight; what was written comes back with it. This tab only.
  const DRAFT = "contact-draft";
  const draft = {
    save() { try { sessionStorage.setItem(DRAFT, JSON.stringify(written.map((f) => f.value))); } catch { /* private mode: no draft */ } },
    load() { try { return JSON.parse(sessionStorage.getItem(DRAFT)) || []; } catch { return []; } },
    drop() { try { sessionStorage.removeItem(DRAFT); } catch { /* nothing was kept */ } },
  };

  // The message grows with its text; browsers with field-sizing do it in CSS.
  const grow = () => {
    if (CSS.supports("field-sizing", "content")) return;
    message.style.height = "auto";
    message.style.height = message.scrollHeight + "px";
  };

  draft.load().forEach((value, i) => { if (value && written[i] && !written[i].value) written[i].value = value; });
  grow();
  form.addEventListener("input", (e) => {
    if (e.target === message) grow();
    draft.save();
  });

  // ---------------------------------------------------------------- the keyboard
  // Its Next key goes from the name to the email instead of sending half a form.
  name.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.isComposing || email.value) return;
    e.preventDefault();
    email.focus();
  });
  // While signing, Send stays in the part of the screen the keyboard leaves, where both fit in it.
  const screenLeft = window.visualViewport;
  const showSend = () => {
    const field = document.activeElement;
    if (!screenLeft || screenLeft.scale > 1.01 || (field !== name && field !== email)) return;
    const under = () => button.getBoundingClientRect().bottom - (screenLeft.offsetTop + screenLeft.height);
    const fits = button.getBoundingClientRect().bottom - field.getBoundingClientRect().top < screenLeft.height;
    if (!fits || under() <= 0) return;
    // scrollIntoView also moves the visible part when the page itself is at its end; a browser that
    // measures against the whole screen, keyboard and all, needs the rest scrolled.
    button.scrollIntoView({ block: "nearest" });
    requestAnimationFrame(() => { if (under() > 0) scrollBy(0, under()); });
  };
  if (screenLeft) screenLeft.addEventListener("resize", showSend);
  form.addEventListener("focusin", () => requestAnimationFrame(showSend));

  // ---------------------------------------------------------------- the token
  // The page carries the time it was served, and /api/contact quietly drops a message whose page is
  // over a day old or a few seconds old (blueprints/api/routes.py). A phone keeps a tab for days, so
  // an old page takes a new token before it sends, and lets it age.
  const HOUR = 60 * 60 * 1000;
  const age = () => { try { return Date.now() - Number(atob(token.value.split(".")[0])) * 1000; } catch { return Infinity; } };
  const renewToken = async (signal) => {
    const page = await fetch(location.pathname, { cache: "no-store", signal });
    if (!page.ok) throw new Error("no new token");
    const fresh = new DOMParser().parseFromString(await page.text(), "text/html").querySelector('#contact-form [name="t"]');
    if (!fresh) throw new Error("no new token");
    token.value = fresh.value;
    await wait(4500);
  };

  // ---------------------------------------------------------------- sending
  // One message per send: while one is on its way (SMTP can take seconds) further submits are
  // ignored. The button is marked, not disabled, so keyboard focus stays on it.
  let sending = false;
  const busy = (on) => {
    sending = on;
    form.classList.toggle("is-busy", on);
    if (on) button.setAttribute("aria-disabled", "true");
    else button.removeAttribute("aria-disabled");
    written.forEach((f) => { f.readOnly = on; });
  };

  const showSent = async (who, address) => {
    document.activeElement.blur();   // the keyboard goes down
    form.classList.add("is-gone");
    await wait(matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 350);
    form.hidden = true;
    title.textContent = "Sent";
    sent.querySelector(".sent__line").textContent = `Thanks, ${who}. The address I have for you is ${address}.`;
    sent.hidden = false;
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
    scrollTo(0, 0);
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;
    const data = Object.fromEntries(new FormData(form));
    busy(true);
    status.textContent = "Sending…";
    const stop = new AbortController();
    const late = setTimeout(() => stop.abort(), 45000);
    try {
      if (!(age() < 20 * HOUR)) {
        await renewToken(stop.signal);
        data.t = token.value;
      }
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: stop.signal,
      });
      if (response.ok) {
        status.textContent = "";
        form.reset();
        draft.drop();
        grow();
        await showSent(data.name.trim(), data.email.trim());
      } else {
        status.textContent = "That didn’t send. Your message is still here, so please try again.";
      }
    } catch (error) {
      console.error("Error:", error);
      status.textContent = stop.signal.aborted
        ? "No answer yet, so I can’t tell if it sent. Your message is still here."
        : "No connection. Your message is still here, so try again when you’re back online.";
    } finally {
      clearTimeout(late);
      busy(false);
    }
  });

  sent.querySelector("button").addEventListener("click", () => {
    sent.hidden = true;
    title.textContent = heading;
    form.hidden = false;
    form.classList.remove("is-gone");
    message.focus();
  });
});
