import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";
import { CustomIcon } from "./Icon";
import './Input.css';
import { useState } from "react";
import type { IconType } from "react-icons";

interface InputProps {
    height?: number;
    inputType: string;
    type: string;
    value: string;
    placeholder: string;
    setValue: (val: string) => void;
    label: string;
    supportingText?: string;
}

const Input = (props: InputProps) => {
    const [localType, setLocalType] = useState(props.type);

    function show() {
        if (localType === 'password') setLocalType('text');
        else setLocalType('password');
    }
    return (
        <div className="input_block">
            <p className="input_label">{props.label}</p>

            <div className="input_ent">
                <input
                    className="input_icon_field"
                    value={props.value}
                    type={localType}
                    placeholder={props.placeholder}
                    onChange={(e) => props.setValue(e.target.value)}
                />

                {props.inputType === "password" && (
                    <div className="input_eye" onClick={() => show()}>
                        <CustomIcon
                            icon={localType === 'password' ? FaRegEye : FaRegEyeSlash}
                            fill="var(--auth-text)"
                            strokeWidth={20}
                            variant="circular"
                            size="var(--text-stat)"
                        />
                    </div>
                )}
            </div>
            {props.supportingText && (
                <p className='supporting_text'>{props.supportingText}</p>
            )}
        </div>
    )
}

export default Input;