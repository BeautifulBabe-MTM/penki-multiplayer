import React, { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

const SERVER = "http://192.168.0.103:3000"; // твой сервер
type SocketType = Socket | null;

const SocketContext = createContext<SocketType>(null);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<SocketType>(null);

  useEffect(() => {
    const s = io(SERVER, { transports: ["websocket"] });
    setSocket(s);

    s.on("connect", () => console.log("✅ connected", s.id));
    s.on("disconnect", () => console.log("❌ disconnected"));

    return () => {
      s.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
