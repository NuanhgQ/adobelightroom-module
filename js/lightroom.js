// Unlocks Adobe Lightroom Mobile client-side premium tools on /v2/account response.
(function () {
  try {
    var raw = $response.body;
    if (typeof raw !== "string" || !raw) {
      $done({});
      return;
    }

    var prefixMatch = raw.match(/^(while\s*\(1\)\s*\{\}\s*\r?\n?)/);
    var prefix = prefixMatch ? prefixMatch[1] : "";
    var body = prefix ? raw.slice(prefix.length) : raw;
    var obj = JSON.parse(body);

    if (!obj || typeof obj !== "object" || (!obj.entitlement && obj.type !== "account")) {
      $done({});
      return;
    }

    var sub = {
      product_id: "lightroom",
      store: "adobe",
      purchase_date: "2019-10-10T16:32:10.254954Z",
      sao: {
        inpkg_CCES: "0",
        inpkg_CCLE: "1",
        inpkg_CCSN: "0",
        inpkg_CCSV: "0",
        inpkg_LCCC: "1",
        inpkg_LPES: "0",
        inpkg_LRBRL: "0",
        inpkg_LRMAC: "0",
        inpkg_LRMC: "1",
        inpkg_LRMP: "1",
        inpkg_LRTB: "1",
        inpkg_PHLT: "1",
        inpkg_PHLT2: "0",
        inpkg_PLES: "0",
        storage_quota: "100"
      }
    };

    if (!obj.entitlement || typeof obj.entitlement !== "object") {
      obj.entitlement = {};
    }
    obj.entitlement.status = "subscriber";
    obj.entitlement.current_subs = sub;
    obj.entitlement.storage = {
      used: 0,
      limit: 1154487209165,
      display_limit: 1099511627776,
      warn: 992137445376
    };
    obj.current_subs = sub;

    if (!obj.avatar || typeof obj.avatar !== "object") {
      obj.avatar = {};
    }
    obj.avatar.placeholder = true;

    $done({ body: prefix + JSON.stringify(obj) });
  } catch (e) {
    $done({});
  }
})();
