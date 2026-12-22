import React, { useEffect, useState } from 'react';
import './NavBarItem.css'
import type { IconType } from 'react-icons';
import { CustomIcon } from './Icon';
import { MdSettings } from 'react-icons/md';

interface NavBarItemProps {
    onClick: () => void;
    main_text: string;
    iconPath: IconType;
    step: number;
    icon_size?: number;
    current_step: number;
    minimized: boolean;
    fill?: string;
    stroke?: number;
    width?: string;
}

const NavBarItem = ({onClick, main_text: main, iconPath: icon, 
    step: step, current_step: curr, minimized, icon_size, fill,
    stroke, width}: NavBarItemProps) => {   
    const w = width ? width : minimized ? '15%' : '';
    return (
        <div
            className="component"
            style={{
                backgroundColor:
                    step === curr
                        ? "var(--bg-active)"
                        : "var(--auth-link)",
                width: w, 
                height: minimized ? "20px" : "",
                borderRadius: minimized ? "50%" : "",
                justifyContent: minimized ? "center" : "space-between",
            }}
            onClick={() => onClick()}
        >
        {
            minimized ?
            <div style={{marginTop: "5px"}}>
                <CustomIcon icon={icon} strokeWidth={stroke ? stroke : 30} fill={fill} variant="circular" size={icon_size ? icon_size : "var(--text-h1)"}/>
            </div>
            :
            <div className='component' style={{marginLeft: "-20px"}}>
                <div style={{marginTop: "5px"}}>
                    <CustomIcon icon={icon} strokeWidth={stroke ? stroke : 30} fill={fill} variant="circular" size={icon_size ? icon_size : "var(--text-h1)"}/>
                </div>
                <p className="main">{main}</p>
            </div>
            
            
        }
        </div>
    );
}

export default NavBarItem;