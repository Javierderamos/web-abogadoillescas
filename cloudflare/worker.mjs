// Keep published .html URLs and serve the homepage at its canonical root.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", {status: 405, headers: {Allow: "GET, HEAD"}});
    }
    if (url.pathname !== "/") {
      return new Response("Not Found", {status: 404});
    }
    url.pathname = "/index.html";
    const response = await env.ASSETS.fetch(new Request(url, request));
    if (!url.hostname.endsWith(".workers.dev")) return response;
    const headers = new Headers(response.headers);
    headers.set("X-Robots-Tag", "noindex");
    return new Response(response.body, {
      status: response.status, statusText: response.statusText, headers
    });
  }
};
