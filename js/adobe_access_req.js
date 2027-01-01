// Removes appDetails.eTag from POST /mobiles/access_profile/v* so COPS returns full INITIAL payload.
(function () {
  try {
    if (!$request || typeof $request.body !== "string" || !$request.body) {
      $done({});
      return;
    }
    var obj = JSON.parse($request.body);
    if (obj && obj.appDetails && obj.appDetails.eTag) {
      delete obj.appDetails.eTag;
      $done({ body: JSON.stringify(obj) });
      return;
    }
    $done({});
  } catch (e) {
    $done({});
  }
})();
