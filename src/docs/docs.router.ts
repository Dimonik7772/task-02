import { join } from "node:path";
import { Router } from "express";

const DOCS_DIR = join(import.meta.dirname, "../../docs");

// Swagger UI comes from a CDN. The version is pinned, and the integrity
// hashes make the browser reject a changed file.
const SWAGGER_UI_URL = "https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.36.0";

// `validatorUrl: null` stops the page from sending the description to the
// online validator of Swagger.
const SWAGGER_PAGE = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>mediateka-api documentation</title>
    <link
      rel="stylesheet"
      href="${SWAGGER_UI_URL}/swagger-ui.css"
      integrity="sha384-z/AtSaOHGn5MJ5auAHXUypohywlIWLBZo1jeGmhdpVIbCnFhxAH92cwdV41oyINc"
      crossorigin="anonymous"
    />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script
      src="${SWAGGER_UI_URL}/swagger-ui-bundle.js"
      integrity="sha384-fUpRgC19yPykTqzdrUbdAg8NTiu16NEKf9U12J+IJWCg8/1mEI8f2+PEIz60Wyd+"
      crossorigin="anonymous"
    ></script>
    <script>
      SwaggerUIBundle({
        url: "/docs/openapi.yaml",
        dom_id: "#swagger-ui",
        validatorUrl: null,
      });
    </script>
  </body>
</html>
`;

export const docsRouter = Router();

docsRouter.get("/", (_req, res) => {
  res.type("html").send(SWAGGER_PAGE);
});

docsRouter.get("/openapi.yaml", (_req, res) => {
  res.sendFile("openapi.yaml", { root: DOCS_DIR });
});
