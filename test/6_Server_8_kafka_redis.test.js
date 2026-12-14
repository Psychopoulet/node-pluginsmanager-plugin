// deps

    // natives
    const { ok, strictEqual } = require("node:assert");
    const { join } = require("node:path");

    // externals
    const { Kafka } = require("kafkajs");
    const { createClient } = require("redis");

    // locals
    const LocalServer = require(join(__dirname, "utils", "Server", "LocalServer.js"));

// const

    (0, process).env.KAFKAJS_NO_PARTITIONER_WARNING = "1";

    const DESCRIPTOR = {
        "openapi": "3.0.2",
        "info": {
            "title": "plugin",
            "version": "1.0.0",
            "description": "test"
        },
        "paths": {}
    };

// private

    function _server (socketServer, options) {

        const server = new LocalServer({
            "descriptor": DESCRIPTOR,
            ...options
        });

        server.socketMiddleware(socketServer);

        return server;

    }

    function _logs () {

        const logs = [];

        return {
            logs,
            "logger": (type, message) => {
                logs.push({
                    type,
                    message
                });
            }
        };

    }

    function _wait () {

        return new Promise((resolve) => {
            setImmediate(resolve);
        });

    }

    function _producer (called) {

        return {
            "connect": () => {
                called.connect += 1;
                return Promise.resolve();
            },
            "send": (payload) => {
                called.send.push(payload);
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
            "publish": (channel, message) => {
                called.publish.push({
                    channel,
                    message
                });
                return Promise.resolve(0);
            },
            "subscribe": () => {
                return Promise.resolve();
            }
        };

    }

    function _kafkaProducer (called) {

        const producer = new Kafka({
            "clientId": "node-pluginsmanager-plugin-test",
            "brokers": [ "localhost:9092" ]
        }).producer();

        producer.connect = () => {
            called.connect += 1;
            return Promise.resolve();
        };

        producer.send = (payload) => {
            called.send.push(payload);
            return Promise.resolve([]);
        };

        return producer;

    }

    function _redisClient (called) {

        const client = createClient({
            "url": "redis://localhost:6379"
        });

        client.connect = () => {
            called.connect += 1;
            return Promise.resolve();
        };

        client.publish = (channel, message) => {
            called.publish.push({
                channel,
                message
            });
            return Promise.resolve(0);
        };

        return client;

    }

    function _assertKafkaPush (called) {

        strictEqual(called.connect, 0, "connect was called");
        strictEqual(called.send.length, 2, "send count is not as expected");

        const [ broadcast, targeted ] = called.send;

        strictEqual(broadcast.topic, "message", "push topic is not as expected");
        strictEqual(broadcast.messages.length, 1, "push messages count is not as expected");
        strictEqual(typeof broadcast.messages[0].key, "undefined", "push must not set a key");

        const broadcastMessage = JSON.parse(broadcast.messages[0].value);

        strictEqual(broadcastMessage.plugin, "plugin", "push plugin is not as expected");
        strictEqual(broadcastMessage.command, "ping", "push command is not as expected");
        strictEqual(broadcastMessage.data, "pong", "push data is not as expected");

        strictEqual(targeted.topic, "message", "pushClient topic is not as expected");
        strictEqual(targeted.messages.length, 1, "pushClient messages count is not as expected");
        strictEqual(targeted.messages[0].key, "client-1", "pushClient key is not as expected");

        const targetedMessage = JSON.parse(targeted.messages[0].value);

        strictEqual(targetedMessage.plugin, "plugin", "pushClient plugin is not as expected");
        strictEqual(targetedMessage.command, "ping", "pushClient command is not as expected");
        strictEqual(targetedMessage.data, "pong", "pushClient data is not as expected");

    }

    function _assertRedisPush (called) {

        strictEqual(called.connect, 0, "connect was called");
        strictEqual(called.publish.length, 2, "publish count is not as expected");

        const [ broadcast, targeted ] = called.publish;

        strictEqual(broadcast.channel, "message", "push channel is not as expected");

        const broadcastMessage = JSON.parse(broadcast.message);

        strictEqual(broadcastMessage.plugin, "plugin", "push plugin is not as expected");
        strictEqual(broadcastMessage.command, "ping", "push command is not as expected");
        strictEqual(broadcastMessage.data, "pong", "push data is not as expected");

        strictEqual(targeted.channel, "client-1", "pushClient channel is not as expected");

        const targetedMessage = JSON.parse(targeted.message);

        strictEqual(targetedMessage.plugin, "plugin", "pushClient plugin is not as expected");
        strictEqual(targetedMessage.command, "ping", "pushClient command is not as expected");
        strictEqual(targetedMessage.data, "pong", "pushClient data is not as expected");

    }

// tests

describe("Server / kafka redis", () => {

    it("should push and pushClient on a Kafka producer without calling connect", () => {

        const called = {
            "connect": 0,
            "send": []
        };
        const server = _server(_producer(called));

        server.push("ping", "pong", false);
        server.pushClient("client-1", "ping", "pong", false);

        return _wait().then(() => {
            _assertKafkaPush(called);
        });

    });

    it("should push and pushClient on a Redis client without calling connect", () => {

        const called = {
            "connect": 0,
            "publish": []
        };
        const server = _server(_redis(called));

        server.push("ping", "pong", false);
        server.pushClient("client-1", "ping", "pong", false);

        return _wait().then(() => {
            _assertRedisPush(called);
        });

    });

    it("should push and pushClient on a real Kafka producer with mocked IO", () => {

        const called = {
            "connect": 0,
            "send": []
        };
        const server = _server(_kafkaProducer(called));

        server.push("ping", "pong", false);
        server.pushClient("client-1", "ping", "pong", false);

        return _wait().then(() => {
            _assertKafkaPush(called);
        });

    });

    it("should push and pushClient on a real Redis client with mocked IO", () => {

        const called = {
            "connect": 0,
            "publish": []
        };
        const server = _server(_redisClient(called));

        server.push("ping", "pong", false);
        server.pushClient("client-1", "ping", "pong", false);

        return _wait().then(() => {
            _assertRedisPush(called);
        });

    });

    it("should log a Kafka send failure", () => {

        const error = new Error("send failed");
        const { logs, logger } = _logs();
        const server = _server({
            "send": () => {
                return Promise.reject(error);
            },
            "sendBatch": () => {
                return Promise.resolve();
            }
        }, {
            logger
        });

        server.push("ping", "pong", false);

        return _wait().then(() => {

            strictEqual(logs.length, 1, "log count is not as expected");
            strictEqual(logs[0].type, "error", "log type is not as expected");
            strictEqual(logs[0].message, error, "log message is not as expected");

        });

    });

    it("should log a Redis publish failure", () => {

        const error = new Error("publish failed");
        const { logs, logger } = _logs();
        const server = _server({
            "publish": () => {
                return Promise.reject(error);
            },
            "subscribe": () => {
                return Promise.resolve();
            }
        }, {
            logger
        });

        server.push("ping", "pong", false);

        return _wait().then(() => {

            strictEqual(logs.length, 1, "log count is not as expected");
            strictEqual(logs[0].type, "error", "log type is not as expected");
            strictEqual(logs[0].message, error, "log message is not as expected");

        });

    });

    it("should log when push cannot validate the descriptor", () => {

        const { logs, logger } = _logs();
        const server = new LocalServer({
            logger
        });

        server.socketMiddleware({
            "send": () => {
                return Promise.resolve();
            },
            "sendBatch": () => {
                return Promise.resolve();
            }
        });
        server.push("ping", "pong", false);

        return _wait().then(() => {

            strictEqual(logs.length, 1, "log count is not as expected");
            strictEqual(logs[0].type, "error", "log type is not as expected");
            ok(logs[0].message instanceof TypeError, "log message is not a TypeError");
            strictEqual(logs[0].message.message, "\"Descriptor\" is not an object", "log message is not as expected");

        });

    });

    it("should log a Kafka pushClient send failure", () => {

        const error = new Error("send failed");
        const { logs, logger } = _logs();
        const server = _server({
            "send": () => {
                return Promise.reject(error);
            },
            "sendBatch": () => {
                return Promise.resolve();
            }
        }, {
            logger
        });

        server.pushClient("client-1", "ping", "pong");

        return _wait().then(() => {

            strictEqual(logs.length, 2, "log count is not as expected");
            strictEqual(logs[0].type, "info", "log type is not as expected");
            ok(logs[0].message.startsWith("<= [PUSH|client-1] "), "log message is not as expected");
            strictEqual(logs[1].type, "error", "log type is not as expected");
            strictEqual(logs[1].message, error, "log message is not as expected");

        });

    });

    it("should log a Redis pushClient publish failure", () => {

        const error = new Error("publish failed");
        const { logs, logger } = _logs();
        const server = _server({
            "publish": () => {
                return Promise.reject(error);
            },
            "subscribe": () => {
                return Promise.resolve();
            }
        }, {
            logger
        });

        server.pushClient("client-1", "ping", "pong");

        return _wait().then(() => {

            strictEqual(logs.length, 2, "log count is not as expected");
            strictEqual(logs[0].type, "info", "log type is not as expected");
            ok(logs[0].message.startsWith("<= [PUSH|client-1] "), "log message is not as expected");
            strictEqual(logs[1].type, "error", "log type is not as expected");
            strictEqual(logs[1].message, error, "log message is not as expected");

        });

    });

});
