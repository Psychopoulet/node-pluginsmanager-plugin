// deps

    // natives
    const { strictEqual, ok } = require("node:assert");
    const { unlink } = require("node:fs");
    const { homedir } = require("node:os");
    const { join } = require("node:path");

    // locals
    const LocalOrchestrator = require(join(__dirname, "utils", "Orchestrator", "LocalOrchestrator.js"));
    const generateDescriptorWithSchemas = require(join(__dirname, "utils", "Orchestrator", "generateDescriptorWithSchemas.js"));

// consts

    const TMP_DESCRIPTOR = join(homedir(), "tmp_descriptor.json");

// tests

describe("Orchestrator / checkDescriptor / schema / limits", () => {

    const orchestrator = new LocalOrchestrator({
        "packageFile": join(__dirname, "..", "package.json"),
        "descriptorFile": TMP_DESCRIPTOR,
        "mediatorFile": join(__dirname, "utils", "Mediator", "LocalMediator.js"),
        "serverFile": join(__dirname, "utils", "Server", "LocalServer.js")
    });

    afterEach(() => {

        return orchestrator.release().then(() => {

            return new Promise((resolve, reject) => {

                unlink(TMP_DESCRIPTOR, (err) => {
                    return err ? reject(err) : resolve();
                });

            });

        });

    });

    afterAll(() => {
        return orchestrator.destroy();
    });

    it("should test wrong integer minimum", () => {

        return generateDescriptorWithSchemas({
            "TestInteger": {
                "description": "Integer description",
                "type": "integer",
                "minimum": false
            }
        }, TMP_DESCRIPTOR).then(() => {
            return orchestrator.load();
        }).then(() => {

            return new Promise((resolve, reject) => {

                orchestrator.init().then(() => {
                    reject(new Error("There is no generated error"));
                }).catch((err) => {

                    strictEqual(typeof err, "object", "Generated error is not an object");
                    ok(err instanceof Error, "Generated error is not as expected");

                    resolve();

                });

            });

        });

    });

    it("should test wrong integer maximum", () => {

        return generateDescriptorWithSchemas({
            "TestInteger": {
                "description": "Integer description",
                "type": "integer",
                "maximum": false
            }
        }, TMP_DESCRIPTOR).then(() => {
            return orchestrator.load();
        }).then(() => {

            return new Promise((resolve, reject) => {

                orchestrator.init().then(() => {
                    reject(new Error("There is no generated error"));
                }).catch((err) => {

                    strictEqual(typeof err, "object", "Generated error is not an object");
                    ok(err instanceof Error, "Generated error is not as expected");

                    resolve();

                });

            });

        });

    });

    it("should test wrong number minimum", () => {

        return generateDescriptorWithSchemas({
            "TestNumber": {
                "description": "Number description",
                "type": "number",
                "minimum": false
            }
        }, TMP_DESCRIPTOR).then(() => {
            return orchestrator.load();
        }).then(() => {

            return new Promise((resolve, reject) => {

                orchestrator.init().then(() => {
                    reject(new Error("There is no generated error"));
                }).catch((err) => {

                    strictEqual(typeof err, "object", "Generated error is not an object");
                    ok(err instanceof Error, "Generated error is not as expected");

                    resolve();

                });

            });

        });

    });

    it("should test wrong number maximum", () => {

        return generateDescriptorWithSchemas({
            "TestNumber": {
                "description": "Number description",
                "type": "number",
                "maximum": false
            }
        }, TMP_DESCRIPTOR).then(() => {
            return orchestrator.load();
        }).then(() => {

            return new Promise((resolve, reject) => {

                orchestrator.init().then(() => {
                    reject(new Error("There is no generated error"));
                }).catch((err) => {

                    strictEqual(typeof err, "object", "Generated error is not an object");
                    ok(err instanceof Error, "Generated error is not as expected");

                    resolve();

                });

            });

        });

    });

    it("should test wrong string minLength", () => {

        return generateDescriptorWithSchemas({
            "TestString": {
                "description": "String description",
                "type": "string",
                "minLength": false
            }
        }, TMP_DESCRIPTOR).then(() => {
            return orchestrator.load();
        }).then(() => {

            return new Promise((resolve, reject) => {

                orchestrator.init().then(() => {
                    reject(new Error("There is no generated error"));
                }).catch((err) => {

                    strictEqual(typeof err, "object", "Generated error is not an object");
                    ok(err instanceof Error, "Generated error is not as expected");

                    resolve();

                });

            });

        });

    });

    it("should test wrong string maxLength", () => {

        return generateDescriptorWithSchemas({
            "TestString": {
                "description": "String description",
                "type": "string",
                "maxLength": false
            }
        }, TMP_DESCRIPTOR).then(() => {
            return orchestrator.load();
        }).then(() => {

            return new Promise((resolve, reject) => {

                orchestrator.init().then(() => {
                    reject(new Error("There is no generated error"));
                }).catch((err) => {

                    strictEqual(typeof err, "object", "Generated error is not an object");
                    ok(err instanceof Error, "Generated error is not as expected");

                    resolve();

                });

            });

        });

    });

});
