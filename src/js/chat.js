// ---------- Share through the messaging app you picked (prefs.chat): WhatsApp, Telegram, Messenger, LINE or another ----------
const CHATS = { wa: ["WhatsApp", "✆"], tg: ["Telegram", "➤"], me: ["Messenger", "✦"], ln: ["LINE", "❝"], other: ["Andere app", "⇪"] };
// "Andere app" is the system's own share sheet (Signal, Viber, sms…): only where the device has one.
const canShareSheet = () => NATIVE || typeof navigator.share === "function";
const chatNow = () => CHATS[prefs.chat] && (prefs.chat !== "other" || canShareSheet()) ? prefs.chat : "wa";
// The share button of the chosen app, with a ▾ beside it to take another one. attr = the data attribute the caller wires, e.g. 'data-sh="chat"'.
const chatFace = () => `<span aria-hidden="true">${CHATS[chatNow()][1]}</span> <span>${CHATS[chatNow()][0]}</span>`;
const chatBtn = attr => `<span class="chat-split"><button class="share-btn chat-go sb-${chatNow()}" type="button" ${attr}>${chatFace()}</button><span class="chat-more"><select class="chat-sel" aria-label="Andere berichtendienst kiezen">${chatOptions()}</select></span></span>`;
const chatOptions = () => Object.entries(CHATS).filter(([k]) => k !== "other" || canShareSheet()).map(([k, c]) => `<option value="${k}"${k === chatNow() ? " selected" : ""}>${c[0]}</option>`).join("");
const onPhone = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "") || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent || ""));
// Does this choice open a web address? Then a caller that has to wait for its link opens the window first.
const chatWindow = () => ["wa", "tg"].includes(chatNow()) || (chatNow() === "ln" && onPhone()) ? window.open("", "_blank") : null;
function openChatUrl(url, w){
  if (w){ w.opener = null; w.location.href = url; } else window.open(url, "_blank", "noopener");
}
// For apps that take no text from a website: put it on the clipboard, so you can paste it.
function chatCopy(text, app){
  const no = () => prompt("Kopieer het bericht", text);
  try { navigator.clipboard.writeText(text).then(() => toast(`Bericht gekopieerd. Plak het in ${app}.`), no); } catch { no(); }
}
function sheetShare(text, app){
  const fail = e => { if (!/abort|cancel|dismiss/i.test(String(e && (e.name + " " + e.message) || e))) chatCopy(text, app); };
  try { (NATIVE ? capCall("Share", "share", { text }) : navigator.share({ text })).catch(fail); } catch (e) { fail(e); }
}
// text = the whole message; link = the web address in it, if there is one.
function chatSend(text, link, w){
  const how = chatNow(), q = encodeURIComponent;
  if (how === "wa") return openChatUrl("https://wa.me/?text=" + q(text), w);
  // Telegram wants an address of its own and shows the text under it
  if (how === "tg") return openChatUrl(`https://t.me/share/url?url=${q(link || APP_HOME)}&text=${q(link ? text.replace(link, "").trim() : text)}`, w);
  if (how === "ln"){   // LINE takes a message from the phone app only
    if (onPhone()) return openChatUrl("https://line.me/R/share?text=" + q(text), w);
    return chatCopy(text, "LINE");
  }
  // Messenger takes no text from a website: on a phone you pick it in the share sheet, else paste it yourself
  if (how === "me"){
    if (onPhone() && canShareSheet()) return sheetShare(text, "Messenger");
    chatCopy(text, "Messenger");
    return openChatUrl("https://www.facebook.com/messages/");
  }
  sheetShare(text, "je berichtenapp");
}
// Where you pick the app: Instellingen, Delen and the ▾ beside every share button.
function renderChatPick(){
  document.querySelectorAll(".chat-sel").forEach(sel => { sel.innerHTML = chatOptions(); });
  document.querySelectorAll(".chat-go").forEach(b => { b.className = `share-btn chat-go sb-${chatNow()}`; b.innerHTML = chatFace(); });
}
// One listener for all of them: the buttons are redrawn all the time, and an open sheet keeps its own.
document.addEventListener("change", e => {
  const sel = e.target;
  if (!sel.classList || !sel.classList.contains("chat-sel")) return;
  prefs.chat = sel.value; savePrefs(); renderChatPick();
});
