/* Test-site guard (Kade, 2026-11-28). deploy.sh puts this at the top of every test build; it is not part of the game.
   1. Offline: the test build plays by different rules than the live game, so it must never write to Hayden's live
      Supabase project (cloud saves, the friends leaderboard, contests, rating votes). Every request to Supabase fails
      here, before it leaves the phone.
   2. Progress reset: the first time a phone opens a build with a new RESET date, every saved 18 Down key on this site is
      cleared, except a few settings. Change RESET to start everyone over again. The live game's site is a different
      address, so its saves are never touched.
   3. Test gifts: see below. */
(function(){
  var RESET = "2026-11-28";
  var KEEP = /^18down\.(mute|meonly|hard|testReset)$/;
  try {
    if (localStorage.getItem("18down.testReset") !== RESET){
      var drop = [];
      for (var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); if (k && k.indexOf("18down.") === 0 && !KEEP.test(k)) drop.push(k); }
      drop.forEach(function(k){ localStorage.removeItem(k); });
      localStorage.setItem("18down.testReset", RESET);
    }
  } catch (e) {}
  var f = window.fetch;
  window.fetch = function(input, init){
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (/supabase\.co/i.test(url)) return Promise.reject(new Error("Online features are off on the test site"));
    return f.apply(this, arguments);
  };
  window.__18DOWN_TEST = true;
  // 3. A test gift (Kade, 2026-11-29: "give me the FR PD disc so I can test something"): once per phone, the FR PD disc is
  //    added to My Player's discs and put in his hand. Found by name, so a reordered disc list can't give the wrong one.
  window.addEventListener("load", function(){
    try {
      if (localStorage.getItem("18down.testGift.frpd") || typeof DISCS === "undefined" || typeof meLoad !== "function") return;
      var i = DISCS.findIndex(function(d){ return d.name === "FR PD"; }); if (i < 0) return;
      var me = meLoad(); me.discs = me.discs || [0]; if (me.discs.indexOf(i) < 0) me.discs.push(i); me.look.disc = i; meSave(me);
      localStorage.setItem("18down.testGift.frpd", "1");
      if (typeof render === "function") render();
    } catch (e) {}
  });
  // 4. Today’s limit, cleared once (Kade, 2026-11-29: "reset today’s limit"): the Fieldwork and Putting Green daily cap starts
  //    again from 0 today. Points already earned stay.
  window.addEventListener("load", function(){
    try {
      var flag = "18down.testDaily.2026-11-29";
      if (localStorage.getItem(flag) || typeof meLoad !== "function") return;
      var me = meLoad(); delete me.spDay; meSave(me);
      localStorage.setItem(flag, "1");
      if (typeof render === "function") render();
    } catch (e) {}
  });
  // 5. Every item (Kade, 2026-12-14: "Make sure I have all the items in the shop"): each time the test site opens, My Player
  //    owns every hat, shirt, bottom and disc in the game, including ones added later. Nothing is put on him.
  window.addEventListener("load", function(){
    try {
      if (typeof meLoad !== "function" || typeof CLOTHES === "undefined" || typeof DISCS === "undefined") return;
      var me = meLoad(), all = function(n){ var a = []; for (var i = 0; i < n; i++) a.push(i); return a; };
      me.clothes = {cap: all(CLOTHES.cap.length), shirt: all(CLOTHES.shirt.length), pants: all(CLOTHES.pants.length)}; me.discs = all(DISCS.length); meSave(me);
      if (typeof render === "function") render();
    } catch (e) {}
  });
})();
