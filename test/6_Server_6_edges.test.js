// deps

    // natives
    const { strictEqual } = require("node:assert");
    const { join } = require("node:path");

    // locals
    const HeritedServer = require(join(__dirname, "utils", "Server", "HeritedServer.js"));

// private

    function _response () {

        const response = {
            "socket": {
                "localPort": 1
            },
            "statusCode": 0,
            "writeHead": () => {
                // nothing to do here
            },
            "end": () => {
                // nothing to do here
            }
        };

        return response;

    }

    function _request (url, method, headers) {

        return {
            "url": url,
            "method": method,
            "headers": headers,
            "socket": {
                "remoteAddress": "127.0.0.1"
            }
        };

    }

    function _call (server, request, response) {

        return new Promise((resolve) => {

            response.end = (...args) => {

                const callback = args.find((item) => {
                    return "function" === typeof item;
                });

                resolve(response);

                if ("function" === typeof callback) {
                    return callback();
                }

                return null;

            };

            server.appMiddleware(request, response, () => {
                return resolve("next");
            });

        });

    }

// tests

describe("Server / edges", () => {

    const server = new HeritedServer();

    beforeAll(() => {
        return server.init();
    });

    afterAll(() => {
        return server.release();
    });

    it("should ignore a descriptor without paths", () => {

        const { paths } = server._Descriptor;

        server._Descriptor.paths = null;

        return _call(server, _request("/node-pluginsmanager-plugin/api/status", "get", {}), _response()).then((result) => {

            strictEqual(result, "next");

        }).finally(() => {
            server._Descriptor.paths = paths;
        });

    });

    it("should ignore a request without an url", () => {

        const request = _request("/node-pluginsmanager-plugin/api/status", "get", {});

        Reflect.deleteProperty(request, "url");

        return _call(server, request, _response()).then((result) => {
            strictEqual(result, "next");
        });

    });

    it("should ignore an undefined method on a known path", () => {

        return _call(
            server,
            _request("/node-pluginsmanager-plugin/api/status", "delete", {}),
            _response()
        ).then((result) => {
            strictEqual(result, "next");
        });

    });

    it("should stringify a numeric content-length", () => {

        return _call(
            server,
            _request("/node-pluginsmanager-plugin/api/status", "get", {
                "content-length": 4
            }),
            _response()
        ).then((response) => {
            strictEqual(response.statusCode, 200);
        });

    });

    it("should reject a put without a valid content-length", () => {

        return _call(
            server,
            _request("/node-pluginsmanager-plugin/api/create", "put", {
                "content-type": "application/json",
                "content-length": "nope"
            }),
            _response()
        ).then((response) => {
            strictEqual(response.statusCode, 411);
        });

    });

    it("should recover when the descriptor response cannot be sent", () => {

        const response = _response();
        let writes = 0;

        response.writeHead = () => {

            writes += 1;

            if (1 === writes) {
                throw new Error("write failed");
            }

        };

        return _call(
            server,
            _request("/node-pluginsmanager-plugin/api/descriptor", "get", {}),
            response
        ).then((result) => {
            strictEqual(result.statusCode, 500);
        });

    });

});
