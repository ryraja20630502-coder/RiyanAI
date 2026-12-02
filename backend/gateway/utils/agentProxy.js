import proxy from "express-http-proxy";

export const agentProxy = (serviceUrl) => {
  return proxy(serviceUrl, {
    parseReqBody: false,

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