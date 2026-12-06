import React, { useEffect, useState } from 'react'
import '../styles/Login.css';
import lightLogo from '../assets/Policy_Sim_Logo_Light_PNG.png';
import { useNavigate } from 'react-router';
import { ButtonLoader } from '../shared/ButtonLoader';
import type { ApiResponse } from '../dtos/Models';
import { changePassword } from '../services/ApiService';

const ResetPassword = () => {
    const [password, setPassword] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const router = useNavigate();
    const [strength, setStrength] = useState(0);
    const passwordsMismatch = confirmPassword !== password;
    const readyToPost = !passwordsMismatch && strength >= 4;
    const [signupfailed, setFailed] = useState(false);
    const hasError = signupfailed || !readyToPost;
    
    useEffect(() => {
        if (passwordsMismatch) {
            setError("Passwords do not match");
        }
    }, [password, confirmPassword, strength]);

    useEffect(() => {
        if (strength < 4) {
            setError("Password is not strong enough");
        }
    }, [strength]);


    useEffect(() => {
        getStrength(password);
    }, [password]);

    async function changePass() {
        try {
            const res: ApiResponse<any> = await changePassword(password);

            if (res.code === 200) {
                router("/login", { replace: true });
            }
        } catch (error) {
            if (error instanceof TypeError) {
                router("/server-error");
                setError("We cant reach policysim right now");
            }
            setError("Password change failed, please try again");
        }
    }

    const getStrength = (password: string) => {
        let st = 0;
        
        if (password.length >= 7) {
            st++;
        } 
        if (/\d/.test(password)) {
            st++;
        } 
        if (/[^a-zA-Z]/.test(password)) {
            st++;
        } 
        if (/[A-Z]/.test(password)) {
            st++;
        }

        setStrength(st);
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
                        <p className='text_header'>WHEN YOU CHANGE YOUR PASSWORD</p>
                        <div className='text_item'>
                            <p className='text_item_number'>01</p>
                            <p className='rest_of_text'>Every device signed in to your account is signed out.</p>
                        </div>
                        <div className='text_item'>
                            <p className='text_item_number'>02</p>
                            <p className='rest_of_text'>We email you to confirm the change, so you'll know if it wasn't you.</p>
                        </div>
                        <div className='text_item'>
                            <p className='text_item_number'>03</p>
                            <p className='rest_of_text'>Your games, reports and ranking stay exactly as they were.</p>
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
                            <p className='right_header'>Choose a new password</p>
                        </div>
                        <div className='input_block'>
                            <p className='input_label'>Password</p>
                            <input 
                            value={password} 
                            type='password' 
                            onChange={(e) => setPassword(e.target.value)}/>
                            <p className='supporting_text'>Use 8+ characters with a mix of letters and numbers.</p>
                        </div>
                        <div className='input_block'>
                            <p className='input_label'>Confirm Password</p>
                            <input 
                            value={confirmPassword} 
                            type='password' 
                            onChange={(e) => {setConfirmPassword(e.target.value);}}/>
                            {
                                hasError ? 
                                <p className='error'>{error}</p> : ""
                            }
                            <div className='basicRow pills'>
                                {[0, 1, 2, 3].map((pill) => (
                                <div
                                    key={pill}
                                    id={`st${pill}`}
                                    className='pill'
                                    style={{
                                        backgroundColor:
                                            strength >= pill
                                                ? "var(--auth-link)"
                                                : "var(--auth-input-border)"
                                    }}
                                />
                            ))}
                            </div>
                        </div>
                        <button className='submitBtn' onClick={() => changePass()} disabled={!readyToPost}>
                            { submitted ?
                                <ButtonLoader/> : <p>Change password</p>
                            }
                        </button>
                        <div className='basicRow'>
                            <p className='right_sub_header'>Remember it? <a className='text_link' onClick={() => router("/login")}>Back to sign in</a></p>
                        </div>                        
                    </div> 
                </div>
            </div>
        </div>
    )
}

export default ResetPassword;