"use client"
import React, { createContext, useContext, useEffect, useState } from "react";
import { io } from 'socket.io-client';
interface ContextType
{
    isConnected:boolean,
    error:string
}
const SOCKET_URL = 'https://tagtalk-backend.onrender.com';

const ChatContext = createContext<ContextType | null>(null);

export const ChatContextProvider = ({children}:{children:React.ReactNode})=>{
    const [isConnected, setIsConnected] = useState(false);
    const [error, setError] = useState('');
  
    useEffect(() => {
  
      const newSocket = io(SOCKET_URL, {
        transports: ['websocket', 'polling']
      })
      newSocket.on('connect', () => {
        console.log('Connected to socket')
        setIsConnected(true);
        setError('');
      })
  
      newSocket.on('disconnect', () => {
        console.log('Disconnected from socket')
        setIsConnected(false);
        setError('Disconnected from socket');
      })
    }, [])
    
    return (
        <ChatContext.Provider value={{isConnected,error}}>
            {children}
        </ChatContext.Provider>
    )

}

export function useChat(){
    const context = useContext(ChatContext);
    if(!context){
        throw new Error("useChat must be used within a ChatContextProvider");
    }
    return context;
}

