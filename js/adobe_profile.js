// Patches Adobe Lightroom Mobile licensing profile:
// - POST /mobiles/access_profile/v3 (asnp.payload base64 JSON, UTF-8 safe for Shadowrocket JSC)
// - Legacy /mobile_profile/nul/v2
(function () {
  var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

  function b64DecodeUtf8(input) {
    var str = String(input || "").replace(/[\s=]+/g, "").replace(/-/g, "+").replace(/_/g, "/");
    var bytes = [];
    for (var i = 0; i < str.length; i += 4) {
      var c0 = B64.indexOf(str.charAt(i));
      var c1 = i + 1 < str.length ? B64.indexOf(str.charAt(i + 1)) : -1;
      var c2 = i + 2 < str.length ? B64.indexOf(str.charAt(i + 2)) : -1;
      var c3 = i + 3 < str.length ? B64.indexOf(str.charAt(i + 3)) : -1;
      if (c0 < 0 || c1 < 0) break;
      bytes.push((c0 << 2) | (c1 >> 4));
      if (c2 >= 0) {
        bytes.push(((c1 & 15) << 4) | (c2 >> 2));
        if (c3 >= 0) {
          bytes.push(((c2 & 3) << 6) | c3);
        }
      }
    }
    var out = [];
    var idx = 0;
    while (idx < bytes.length) {
      var b0 = bytes[idx++];
      if (b0 < 128) {
        out.push(String.fromCharCode(b0));
      } else if (b0 >= 194 && b0 <= 223 && idx < bytes.length) {
        var b1 = bytes[idx++];
        out.push(String.fromCharCode(((b0 & 31) << 6) | (b1 & 63)));
      } else if (b0 >= 224 && b0 <= 239 && idx + 1 < bytes.length) {
        var d1 = bytes[idx++], d2 = bytes[idx++];
        out.push(String.fromCharCode(((b0 & 15) << 12) | ((d1 & 63) << 6) | (d2 & 63)));
      } else if (b0 >= 240 && b0 <= 244 && idx + 2 < bytes.length) {
        var e1 = bytes[idx++], e2 = bytes[idx++], e3 = bytes[idx++];
        var cp = (((b0 & 7) << 18) | ((e1 & 63) << 12) | ((e2 & 63) << 6) | (e3 & 63)) - 65536;
        out.push(String.fromCharCode(55296 | (cp >> 10), 56320 | (cp & 1023)));
      }
    }
    return out.join("");
  }

  function b64EncodeUtf8(str) {
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var cp = str.charCodeAt(i);
      if (cp >= 55296 && cp <= 56319 && i + 1 < str.length) {
        var lo = str.charCodeAt(i + 1);
        if (lo >= 56320 && lo <= 57343) {
          i++;
          cp = 65536 + ((cp - 55296) << 10) + (lo - 56320);
        }
      }
      if (cp < 128) {
        bytes.push(cp);
      } else if (cp < 2048) {
        bytes.push(192 | (cp >> 6), 128 | (cp & 63));
      } else if (cp < 65536) {
        bytes.push(224 | (cp >> 12), 128 | ((cp >> 6) & 63), 128 | (cp & 63));
      } else {
        bytes.push(240 | (cp >> 18), 128 | ((cp >> 12) & 63), 128 | ((cp >> 6) & 63), 128 | (cp & 63));
      }
    }
    var out = [];
    for (var j = 0; j < bytes.length; j += 3) {
      var n0 = bytes[j];
      var has1 = j + 1 < bytes.length;
      var has2 = j + 2 < bytes.length;
      var n1 = has1 ? bytes[j + 1] : 0;
      var n2 = has2 ? bytes[j + 2] : 0;
      out.push(B64.charAt(n0 >> 2));
      out.push(B64.charAt(((n0 & 3) << 4) | (n1 >> 4)));
      out.push(has1 ? B64.charAt(((n1 & 15) << 2) | (n2 >> 6)) : "=");
      out.push(has2 ? B64.charAt(n2 & 63) : "=");
    }
    return out.join("");
  }

  try {
    var body = JSON.parse($response.body);
    if (!body || typeof body !== "object") {
      $done({});
      return;
    }

    var expiry = 4102395009000;
    var now = Date.now();
    var legacyJson = JSON.stringify({
      licenseId: "TEMP_LICENSE_PROD",
      licenseType: 3,
      licenseVersion: "1.0",
      effectiveEndTimestamp: expiry,
      graceTime: 0,
      licensedFeatures: [],
      enigmaData: {
        productId: 598,
        serialKey: "994304170022856772300296",
        clearSerialKey: "12044938704595791057",
        locale: "ALL",
        associatedLocales: "ALL",
        platform: 0,
        isk: 5984027,
        customerId: 0,
        deliveryMethod: 3,
        pc: true,
        rb: false
      }
    });

    // Modern Lightroom Mobile: POST /mobiles/access_profile/v3 (asnp.payload)
    if (body.asnp && typeof body.asnp.payload === "string") {
      var a = JSON.parse(b64DecodeUtf8(body.asnp.payload));

      a.responseType = "INITIAL";
      a.profileStatus = "PROFILE_AVAILABLE";
      a.profileStatusReason = 1000;
      a.profileStatusReasonText = "Profile Available due to an acquired plan provisioned and ACTIVE";

      if (!a.appProfile || typeof a.appProfile !== "object") {
        a.appProfile = { appId: "NimbusiPhoneMobileiOS1", accessibleItems: [], secondaryAppProfiles: {} };
      }
      if (!Array.isArray(a.appProfile.accessibleItems) || a.appProfile.accessibleItems.length === 0) {
        var ownerId = (a.userProfile && a.userProfile.userId) ? a.userProfile.userId : "AdobeID";
        a.appProfile.accessibleItems = [{
          status: "ACTIVE",
          source: {
            owner_id: ownerId,
            id: "B0AF2D3FBEFB6B5BA08A",
            type: "LICENSE",
            status_reason: "NORMAL",
            can_access_until: expiry
          },
          fulfillable_items: {}
        }];
      }

      var item = a.appProfile.accessibleItems[0];
      item.status = "ACTIVE";
      item.source = item.source || {};
      item.source.type = "LICENSE";
      item.source.status_reason = "NORMAL";
      item.source.can_access_until = expiry;

      var fi = (item.fulfillable_items && typeof item.fulfillable_items === "object")
        ? item.fulfillable_items
        : {};
      fi.cc_storage = {
        enabled: true,
        feature_sets: {
          CS_LVL_2: { id: "CS_LVL_2", label: "CS LVL 2", enabled: true },
          VRT_30: { id: "VRT_30", label: "VRT 30", enabled: true }
        },
        charging_model: { cap: 100, unit: "GB", model: "RECURRING", overage: "NA", rollover: 0 }
      };
      fi.lightroom_mobile_app = {
        enabled: true,
        charging_model: { model: "RECURRING", overage: "NA", rollover: 0 }
      };
      fi.photoshop_express = {
        enabled: true,
        charging_model: { model: "RECURRING", overage: "NA", rollover: 0 }
      };
      fi.core_services_cc = {
        enabled: true,
        feature_sets: {
          CS_LVL_2: { id: "CS_LVL_2", label: "CS LVL 2", enabled: true }
        },
        charging_model: { model: "RECURRING", overage: "NA", rollover: 0 }
      };
      item.fulfillable_items = fi;

      if (a.controlProfile && typeof a.controlProfile === "object") {
        a.controlProfile.validUptoTimestamp = expiry;
        a.controlProfile.cacheRefreshControl = {
          appRefreshInterval: 87840000,
          nglLibRefreshInterval: 87840000
        };
        a.controlProfile.overrideStatusForLocalSignout = "PROFILE_DENIED";
        if (a.controlProfile.appUsageTrackingControl) {
          a.controlProfile.appUsageTrackingControl.enabledTracking = false;
        }
      }

      a.frlProfile = "{}";
      a.legacyProfile = legacyJson;
      a.additionalLegacyProfiles = "{}";

      body.asnp.payload = b64EncodeUtf8(JSON.stringify(a));
      $done({ body: JSON.stringify(body) });
      return;
    }

    // Legacy endpoint: /mobile_profile/nul/v2
    if (body.mobileProfile && typeof body.mobileProfile === "object") {
      body.mobileProfile.profileStatus = "PROFILE_AVAILABLE";
      body.mobileProfile.legacyProfile = legacyJson;
      body.mobileProfile.relationshipProfile = JSON.stringify([
        {
          profileGenerationTimestamp: now,
          licenseId: "",
          licenseExpiryTimestamp: expiry,
          appEntitlementStatus: "SUBSCRIPTION",
          activationType: "NAMED_USER",
          billingStatus: "NORMAL",
          usedForLegacyProfile: true,
          licenseExpiryWarningControl: {
            warningStartTimestamp: expiry,
            warningInterval: 0
          }
        }
      ]);
      $done({ body: JSON.stringify(body) });
      return;
    }

    $done({});
  } catch (e) {
    $done({});
  }
})();
