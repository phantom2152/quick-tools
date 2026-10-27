FROM node:22-alpine AS vendor
WORKDIR /v
RUN npm i tesseract.js@5 tesseract.js-core@5 @tesseract.js-data/eng \
  qr-code-styling@1.5.0 @zxing/library@0.21.3
RUN mkdir -p out/core out/lang \
  && cp node_modules/tesseract.js/dist/tesseract.min.js node_modules/tesseract.js/dist/worker.min.js out/ \
  && cp node_modules/tesseract.js-core/tesseract-core* out/core/ \
  && cp node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz out/lang/ \
  && cp node_modules/qr-code-styling/lib/qr-code-styling.js out/ \
  && cp node_modules/@zxing/library/umd/index.min.js out/zxing.min.js

FROM nginx:alpine
COPY *.html *.css *.svg /usr/share/nginx/html/
COPY --from=vendor /v/out /usr/share/nginx/html/vendor
COPY <<'EOF' /usr/share/nginx/html/vendor/shim.js
(() => {
  const abs = (p) => new URL(p, location.href).href;
  const orig = Tesseract.createWorker;
  Tesseract.createWorker = (langs, oem, opts = {}, config) =>
    orig(langs, oem, {
      workerPath: abs("vendor/worker.min.js"),
      corePath: abs("vendor/core"),
      langPath: abs("vendor/lang"),
      ...opts,
    }, config);
})();
EOF
WORKDIR /usr/share/nginx/html
RUN sed -i 's#https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js#vendor/tesseract.min.js"></script><script src="vendor/shim.js#' ocr.html \
  && sed -i 's#https://unpkg.com/qr-code-styling@1.5.0/lib/qr-code-styling.js#vendor/qr-code-styling.js#' qr.html \
  && sed -i 's#https://unpkg.com/@zxing/library@[^"]*#vendor/zxing.min.js#' qr.html \
  && sed -i 's#"/favicon.svg"#"favicon.svg"#' *.html \
  && grep -q 'vendor/shim.js' ocr.html \
  && grep -q 'vendor/qr-code-styling.js' qr.html \
  && grep -q 'vendor/zxing.min.js' qr.html