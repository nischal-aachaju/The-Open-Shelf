import cors from "cors";

export function createCorsMiddleware(clientUrl = process.env.CLIENT_URL) {
  if (typeof clientUrl !== "string" || clientUrl === "*") {
    throw new Error("CLIENT_URL must be set to one exact frontend origin");
  }

  let parsedOrigin;
  try {
    parsedOrigin = new URL(clientUrl);
  } catch {
    throw new Error("CLIENT_URL must be a valid http(s) frontend origin");
  }

  if (
    !["http:", "https:"].includes(parsedOrigin.protocol) ||
    parsedOrigin.origin !== clientUrl
  ) {
    throw new Error("CLIENT_URL must be a valid http(s) frontend origin without a path");
  }

  return cors({
    origin: (requestOrigin, callback) => {
      callback(null, requestOrigin === clientUrl ? clientUrl : false);
    },
    credentials: true,
    optionsSuccessStatus: 204,
  });
}
