// AIVIS "no-key eye" for the web app: recognises everyday things in a camera picture inside the browser.
// Uses TensorFlow.js and the COCO-SSD model (80 kinds of things: people, cars, traffic lights, chairs, cups...).
// Nothing is sent anywhere: the model is downloaded once from the CDN and runs on the phone.
// Called from Dart (lib/eye_web.dart): aivisEyeLoad() and aivisEyeDetect(jpegBytes) -> JSON string.
(function () {
  var model = null, loading = null;

  function script(src) {
    return new Promise(function (ok, fail) {
      var s = document.createElement('script');
      s.src = src; s.async = true; s.onload = ok; s.onerror = function () { fail(new Error('load ' + src)); };
      document.head.appendChild(s);
    });
  }

  // loads only when first needed, so people with an AI key never download it
  window.aivisEyeLoad = function () {
    if (model) return Promise.resolve(true);
    if (!loading) {
      loading = (window.tf ? Promise.resolve() : script('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4/dist/tf.min.js'))
        .then(function () { return window.cocoSsd ? null : script('https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2/dist/coco-ssd.min.js'); })
        .then(function () { return window.cocoSsd.load({ base: 'lite_mobilenet_v2' }); })
        .then(function (m) { model = m; return true; })
        .catch(function (e) { loading = null; throw e; });
    }
    return loading;
  };

  // which lamp of a traffic light is lit: counts bright red, yellow and green pixels inside its box
  function lightColour(g, b) {
    var x = Math.max(0, Math.floor(b[0])), y = Math.max(0, Math.floor(b[1]));
    var w = Math.max(1, Math.floor(b[2])), h = Math.max(1, Math.floor(b[3]));
    var d;
    try { d = g.getImageData(x, y, w, h).data; } catch (e) { return null; }
    var red = 0, yellow = 0, green = 0;
    for (var i = 0; i < d.length; i += 4) {
      var r = d[i], gr = d[i + 1], bl = d[i + 2];
      if (r > 170 && gr > 140 && bl < 110) yellow++;
      else if (r > 170 && gr < 110 && bl < 120) red++;
      else if (gr > 150 && r < 130 && bl < 210) green++;
    }
    var most = Math.max(red, yellow, green), need = Math.max(12, w * h * 0.004);
    if (most < need) return null;
    return most === red ? 'red' : most === green ? 'green' : 'yellow';
  }

  window.aivisEyeDetect = function (bytes) {
    return window.aivisEyeLoad().then(function () {
      return createImageBitmap(new Blob([bytes], { type: 'image/jpeg' }));
    }).then(function (bmp) {
      var c = document.createElement('canvas');
      c.width = bmp.width; c.height = bmp.height;
      var g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(bmp, 0, 0);
      return model.detect(c, 20, 0.45).then(function (found) {
        return JSON.stringify({
          w: c.width, h: c.height,
          objects: found.map(function (p) {
            return { c: p['class'], s: p.score, b: p.bbox, light: p['class'] === 'traffic light' ? lightColour(g, p.bbox) : null };
          }),
        });
      });
    });
  };
})();
