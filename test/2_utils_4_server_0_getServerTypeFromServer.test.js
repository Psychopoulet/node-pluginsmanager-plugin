// deps

    // natives
    const { strictEqual } = require("node:assert");
    const { join } = require("node:path");

    // locals
    const getServerTypeFromServer = require(join(__dirname, "..", "lib", "src", "utils", "server", "getServerTypeFromServer.ts"));

// tests

describe("utils / server / getServerTypeFromServer", () => {

    it("should return UNKNOWN when the server is neither websocket nor socket.io", () => {

        strictEqual(getServerTypeFromServer.default({}), "UNKNOWN", "generated data is not as expected");
        strictEqual(getServerTypeFromServer.default({
            "clients": {},
            "sockets": {}
        }), "UNKNOWN", "generated data is not as expected");

    });

    it("should return KAFKA when the server looks like a Kafka producer", () => {

        strictEqual(getServerTypeFromServer.default({
            "send": () => {
                // nothing to do here
            },
            "sendBatch": () => {
                // nothing to do here
            }
        }), "KAFKA", "generated data is not as expected");

    });

    it("should return REDIS when the server looks like a Redis client", () => {

        strictEqual(getServerTypeFromServer.default({
            "publish": () => {
                // nothing to do here
            },
            "subscribe": () => {
                // nothing to do here
            }
        }), "REDIS", "generated data is not as expected");

    });

});
