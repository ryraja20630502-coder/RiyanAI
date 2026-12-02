import proxy from "express-http-proxy";

export const billingProxy = (serviceUrl) => {
  return proxy(serviceUrl, {
    parseReqBody: false,

    proxyReqPathResolver: (req) => {
      return `/api/billing${req.url}`;
    },

    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      proxyReqOpts.headers = {
        ...proxyReqOpts.headers,
      };

      if (srcReq.user) {
        proxyReqOpts.headers["x-user-id"] = srcReq.user.userId;
      }

      return proxyReqOpts;
    },
  });
};