// deps

    // natives
    const { strictEqual } = require("node:assert");
    const { join } = require("node:path");

    // locals
    const { Server } = require(join(__dirname, "..", "lib", "src", "main.cts"));

// private

    function _producer (called) {

        return {
            "connect": () => {
                called.connect += 1;
                return Promise.resolve();
            },
            "send": () => {
                called.send += 1;
                return Promise.resolve();
            },
            "sendBatch": () => {
                return Promise.resolve();
            }
        };

    }

    function _redis (called) {

        return {
            "connect": () => {
                called.connect += 1;
                return Promise.resolve();
            },
            "publish": () => {
                called.publish += 1;
                return Promise.resolve(0);
            },
            "subscribe": () => {
                return Promise.resolve();
            }
        };

    }

    function _store (client, called) {

        const server = new Server({
            "externalResourcesDirectory": ""
        });

        server.socketMiddleware(client);

        strictEqual(server._socketServer, client, "stored server is not the given client");
        strictEqual(called.connect, 0, "connect was called");
        strictEqual(called.send, 0, "send was called");
        strictEqual(called.publish, 0, "publish was called");

    }

// tests

describe("Server / socketMiddleware", () => {

    it("should store a Kafka producer and a Redis client without calling them", () => {

        const called = {
            "connect": 0,
            "send": 0,
            "publish": 0
        };

        _store(_producer(called), called);
        _store(_redis(called), called);

    });

});
