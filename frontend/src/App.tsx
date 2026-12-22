    import './App.css';
import { useEffect, useState } from 'react';
import { produrl } from './utils/FetchWrapper';
import type { ApiResponse, ServerStatus, ThemeResponse } from './dtos/Models';
import MaintenanceGate from './services/MaintenanceGate';
import { useNavigate } from 'react-router';
import { useAuth } from './services/AuthProvider';
import { getUserTheme } from './services/ApiService';
import PageLoader from './shared/PageLoader';
import { useToast } from './services/ToastContext';
import Toast from './shared/Toast';
import Sabbath from './pages/Sabbath';

export default function App() {
    const [status, setStatus] = useState<boolean>(true);
    const [upTime, setUpTime] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const router = useNavigate();
    const {user} = useAuth();
    const {toastData, setToastData} = useToast();
    const [now, setNow] = useState(new Date(Date.now()));
    const isSabbath: boolean = now.getDay() === 6; // Well its meant to be the 7th day but the world doesn't know the truth
    const sabbathUptime = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 7, 0, 0); 

    useEffect(() => {
        getTheme();
    }, []);

    async function getServerStatus() {
        try {
            const url = `${produrl}/api/pu/server/status`;
            const response = await fetch(url, {
                method: "GET",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                }
            });

            const data = await response.json() as  ApiResponse<ServerStatus>;
            setStatus(data.result.serverStatus);
            setUpTime(data.result.expectedUpTime);
        } catch(error) {
            if (error instanceof TypeError) {
                // router("/server-error");
            }
        }
    }

    async function getTheme() {
        setLoading(true);
        
        try {
            //if (!user) router("/login");
            if (user) {
                const themeObj: ThemeResponse = await getUserTheme(user?.id);
                document.documentElement.setAttribute("data-theme", themeObj.theme);
            }            
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (!status) {
            router("/maintenance");
        }
        getServerStatus();
    }, []);

    useEffect(() => {
        if (toastData !== undefined) {
            setTimeout(() => {
                setToastData(undefined);
            }, 5000);
        }
    }, [toastData]);

    function close() {
        setToastData(undefined);
    }


    return (
        isSabbath ?
            <Sabbath upTime={sabbathUptime.toISOString()}/> 
        : 
            loading ?
                <PageLoader/> 
                    :
                <>
                    <MaintenanceGate status={status} upTime={upTime} />
                    <Toast main={toastData?.main ?? ""} supporting={toastData?.supporting ?? ""} canClose={toastData?.canClose ?? false}
                    showToast={toastData !== undefined} theme={toastData?.theme ?? "neutral"} close={() => close()}/>   
                </>
    );
}