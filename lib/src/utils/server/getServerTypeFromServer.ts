// types & interfaces

    // externals
    import type { Producer } from "kafkajs";
    import type { RedisClientType } from "redis";
    import type { Server as SocketIOServer } from "socket.io";
    import type { Server as WebSocketServer } from "ws";

    // locals

    import type { Server as SocketIOServerV2 } from "../../../@types/socket.io-v2";

    export type tEventServer = WebSocketServer | SocketIOServer | SocketIOServerV2 | Producer | RedisClientType;

// private

    // methods

    function _isWebsocket (server: tEventServer): boolean {

        if ("object" !== typeof (server as unknown as Record<string, unknown>).clients) {
            return false;
        }

        const { clients } = server as WebSocketServer;

        return "function" === typeof clients.forEach;

    }

    function _isSocketIO (server: tEventServer): boolean {

        if ("object" !== typeof (server as unknown as Record<string, unknown>).sockets) {
            return false;
        }

        const { sockets } = server as SocketIOServer | SocketIOServerV2;

        return "function" === typeof sockets.emit; // both versions of Socket.IO have an "emit" property

    }

    function _isKafka (server: tEventServer): boolean {
        return "function" === typeof (server as Producer).send && "function" === typeof (server as Producer).sendBatch;
    }

    function _isRedis (server: tEventServer): boolean {
        return "function" === typeof (server as RedisClientType).publish && "function" === typeof (server as RedisClientType).subscribe;
    }

// module

export default function getServerTypeFromServer (server?: tEventServer | null): "NO_SERVER" | "WEBSOCKET" | "SOCKETIO" | "KAFKA" | "REDIS" | "UNKNOWN" {

    if ("undefined" === typeof server || null === server) {
        return "NO_SERVER";
    }

    if (_isWebsocket(server)) {
        return "WEBSOCKET";
    }

    if (_isSocketIO(server)) {
        return "SOCKETIO";
    }

    if (_isKafka(server)) {
        return "KAFKA";
    }

    if (_isRedis(server)) {
        return "REDIS";
    }

    return "UNKNOWN";

}
