import { createContext, useContext, useState } from "react";
import type { ReactNode, Dispatch, SetStateAction } from "react";
import type { ToastData } from "../components/Dashboard";

interface ToastContextType {
    toastData: ToastData | undefined;
    setToastData: Dispatch<SetStateAction<ToastData | undefined>>;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider = ({ children }: { children: ReactNode }) => {
    const [toastData, setToastData] = useState<ToastData | undefined>(undefined);

    return (
        <ToastContext.Provider value={{
            toastData,
            setToastData
        }}>
            {children}
        </ToastContext.Provider>
    );
};

export function useToast() {
    const context = useContext(ToastContext);

    if (!context) {
        throw new Error("useToast must be used within ToastProvider");
    }

    return context;
}