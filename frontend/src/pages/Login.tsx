import React, { useEffect, useState } from 'react'
import '../styles/Login.css';
import lightLogo from '../assets/Policy_Sim_Logo_Light_PNG.png';

import { useNavigate } from 'react-router';
import { ButtonLoader } from '../shared/ButtonLoader';
import getDeviceInfo from '../utils/GetDeviceInfo';
import { useAuth } from '../services/AuthProvider';
import { fetchUserIp } from '../services/ApiService';
import Input from '../shared/Input';
import type { ToastData } from '../components/Dashboard';
import { useToast } from '../services/ToastContext';

interface LoginRequest {
    email: string;
    password: string;
    ipAddress: string;
    deviceInfo: string;
}

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [ip, setIp] = useState("");
    const [error, setError] = useState("");

    const readyToPost = email.length > 0 && password.length > 0 && ip != "";
    const router = useNavigate();

    const {login} = useAuth();
    const {setToastData} = useToast();

    useEffect(() => {
        fetchUserIp().then((ip) => {
            setIp(ip);
        });
    }, []);


    async function handleLogin() {
        setSubmitted(true);
        setError("");

        try {
            const res = await login({
                email,
                password,
                ipAddress: ip,
                deviceInfo: getDeviceInfo()
            });
            console.log(res.code);

            if (res.code === 200) {
                sessionStorage.clear();
                console.log("IF REACHED")
                sessionStorage.setItem("userId", res.result.id);
                sessionStorage.setItem("expirytime", res.result.tokenExpirationTime);

                localStorage.setItem("refreshToken", res.result.refreshToken);
                router(`/home/${res.result.sessionHash}/dashboard`, { replace: true });

                const toast: ToastData = {
                    main: `Login successful`,
                    supporting: "Login successful. Check your notifications for updates",
                    canClose: true,
                    theme: "good"
                }
            
                setToastData(toast);
            } else {
                console.log("ELSE REACHED")
                setError(res.message);
                if (res.code >= 500) { router("/server-error"); setError("We cant reach policysim right now"); }
            }
        } catch (error) {
            //setError("Login failed, please try again");
        } finally {
            setSubmitted(false);
        }
    }

    return (
        <div className='auth'>
            <div className='login_container'>
                <div className='container_left'>
                    <div className='logo_layer'>
                        <img src={lightLogo} alt='PolicySim Logo' className='logoImg'/>
                        <p className='logo_text'>POLICYSIM</p>
                    </div>
                    <div className='left_text_area'>
                        <p className='text_header'>HOW A GAME WORKS</p>
                        <div className='text_item'>
                            <p className='text_item_number'>01</p>
                            <p className='rest_of_text'>Pick one of eight UK cities. The other seven are run by the computer.</p>
                        </div>
                        <div className='text_item'>
                            <p className='text_item_number'>02</p>
                            <p className='rest_of_text'>Each month, choose a policy: raise or cut taxes, expand spending, invest in infrastructure, or restructure debt.</p>
                        </div>
                        <div className='text_item'>
                            <p className='text_item_number'>03</p>
                            <p className='rest_of_text'>Inflation, unemployment, debt and stability respond. At the end, you are ranked against the other seven.</p>
                        </div>
                    </div>


                    <div className='left_main_text_area'>
                        <p className='main_text'>Build.</p>
                        <p className='main_text'>Govern.</p>
                        <p className='main_text'>Prosper.</p>
                        <p>© 2026 PolicySim</p>
                    </div>
                </div>
                <div className='container_right'>
                    <div className='login_block'>
                        <div>
                            <p className='right_header'>Login to your account</p>
                        </div>

                        <Input label='Email' type='text' inputType='text'
                        value={email} placeholder='JohnDoe@gmail.com'
                        setValue={setEmail}/>

                        <Input label='Password' type='password' inputType='password'
                        value={password} placeholder=''
                        setValue={setPassword}/>
                        <div className='basicRow'>
                            <p className='right_sub_header'>Don't have an account? <a className='text_link' onClick={() => router("/sign-up")}>Sign Up</a></p>
                        </div>
                        <button className='submitBtn' onClick={() => handleLogin()} disabled={!readyToPost}>
                            { submitted ?
                                <ButtonLoader/> : <p>Login to your account</p>
                            } 
                        </button>  
                        {
                            error ?
                            <div className='error_div'><p>{error}</p></div>  : ""
                        }                                         
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login;