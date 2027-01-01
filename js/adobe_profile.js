// Patches Adobe unified mobile licensing profile (lcs-mobile-cops.adobe.io/mobile_profile/nul/v*).
(function () {
  try {
    var obj = JSON.parse($response.body);
    if (!obj || !obj.mobileProfile || typeof obj.mobileProfile !== "object") {
      $done({});
      return;
    }

    var now = Date.now();
    var expiry = 4092599349000;

    obj.mobileProfile.profileStatus = "PROFILE_AVAILABLE";
    obj.mobileProfile.legacyProfile = JSON.stringify({
      licenseId: "",
      licenseType: 3,
      licenseVersion: "1.0",
      effectiveEndTimestamp: expiry,
      graceTime: 8553600000,
      licensedFeatures: [],
      enigmaData: {
        productId: 598,
        serialKey: "",
        clearSerialKey: "",
        locale: "ALL",
        associatedLocales: "ALL",
        platform: 0,
        isk: 5984027,
        customerId: 0,
        deliveryMethod: 3,
        pc: true,
        rb: true
      }
    });
    obj.mobileProfile.relationshipProfile = JSON.stringify([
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

    $done({ body: JSON.stringify(obj) });
  } catch (e) {
    $done({});
  }
})();
