// deps

    // natives
    const { strictEqual } = require("node:assert");
    const { createServer } = require("node:http");
    const { join } = require("node:path");
    const { URL } = require("node:url");

    // locals

        const LocalOrchestrator = require(join(__dirname, "utils", "Orchestrator", "LocalOrchestrator.js"));
        const tests = require(join(__dirname, "utils", "Server", "tests.js"));

// consts

    const GOOD_OPTIONS = {
        "packageFile": join(__dirname, "..", "package.json"),
        "descriptorFile": join(__dirname, "utils", "DescriptorUser", "Descriptor.json"),
        "mediatorFile": join(__dirname, "utils", "Mediator", "LocalMediator.js"),
        "serverFile": join(__dirname, "utils", "Server", "LocalServer.js")
    };

    const HERITED_OPTIONS = {
        "packageFile": join(__dirname, "..", "package.json"),
        "descriptorFile": join(__dirname, "utils", "DescriptorUser", "Descriptor.json"),
        "mediatorFile": join(__dirname, "utils", "Mediator", "HeritedMediator.js"),
        "serverFile": join(__dirname, "utils", "Server", "ServerWithSockets.js")
    };

// tests

describe("Orchestrator / request / http", () => {

    let runningServer = null;
    const orchestrator = new LocalOrchestrator(HERITED_OPTIONS);

    beforeAll(() => {

        orchestrator.disableCheckParameters().disableCheckResponse();

        return orchestrator.load().then(() => {
            return orchestrator.init();
        }).then(() => {

            orchestrator.disableCheckParameters().disableCheckResponse();

            const url = new URL(orchestrator._Descriptor.servers[0].url, "http://localhost"); // any url, but "http://localhost" is used to avoid errors
            const port = parseInt(url.port, 10);

            return new Promise((resolve) => {

                runningServer = createServer((req, res) => {

                    orchestrator.appMiddleware(req, res, () => {

                        res.writeHead(404, {
                            "Content-Type": "application/json; charset=utf-8"
                        });

                        res.end(JSON.stringify({
                            "code": "404",
                            "message": "Unknown page"
                        }));

                    });

                }).listen(port, resolve);

            });

        });

    });

    afterAll(() => {

        return orchestrator.release().then(() => {
            return orchestrator.destroy();
        }).then(() => {

            return runningServer ? new Promise((resolve) => {

                runningServer.close(() => {
                    runningServer = null;
                    resolve();
                });

            }) : Promise.resolve();

        });

    });

    it("should test app middleware without Server", () => {

        const res = new LocalOrchestrator(GOOD_OPTIONS).appMiddleware(null, null, () => {
            return false;
        });

        strictEqual(typeof res, "undefined", "Generated result is not undefined");

    });

    tests(orchestrator, true);

});
