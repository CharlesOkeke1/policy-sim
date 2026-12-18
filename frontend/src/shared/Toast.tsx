import React from 'react'
import './Toast.css';
import { FaCheckCircle, FaExclamationTriangle, FaInfoCircle, FaTimes, FaTimesCircle } from 'react-icons/fa';
import { CustomIcon } from './Icon';
import type { IconType } from 'react-icons';
import type { ToastTheme } from '../dtos/Models';

interface ToastProps {
    main: string;
    supporting: string;
    size?: "sm" | "md" | "full";
    theme: ToastTheme;
    canClose: boolean;
    showToast: boolean;
    close: () => void;
}

const Toast = (props: ToastProps) => {
    const textAndOutline = `var(--status-${props.theme})`;
    const bg = `var(--status-${props.theme}-surface)`;

    let icon;

    switch(props.theme) {
        case "bad":
            icon = FaTimesCircle;
            break;
        case "warn":
            icon = FaExclamationTriangle;
            break;
        case "good":
            icon = FaCheckCircle;
            break;
        default:
            icon = FaInfoCircle;
    }

    return (
        <>
        {props.showToast && (
            <div className='toast'>
                <div className='toastContainer' style={{background: bg, border: `1px solid ${textAndOutline}`, color: textAndOutline}}>
                    <div className='content_row'>
                        <div className='dice_icon' style={{marginTop: '3px'}}>
                            <CustomIcon icon={icon} strokeWidth={0} variant="circular" size={"var(--text-icon-lg)"} color={textAndOutline} fill={textAndOutline}/>
                        </div>
                        <div className='content'>
                            <strong>{props.main}</strong>
                            {props.supporting && (
                                <p>{props.supporting}</p>
                            )}
                        </div>
                    </div>
                    {props.canClose && (
                        <div className='dice_icon' style={{marginTop: '3px', cursor: 'pointer'}} onClick={props.close}>
                            <CustomIcon icon={FaTimes} strokeWidth={0} variant="circular" size={"var(--text-stat)"} color={textAndOutline} fill={textAndOutline}/>
                        </div>
                    )}
                    
                </div>
            </div>
        )}
        </>
    )
}

export default Toast;