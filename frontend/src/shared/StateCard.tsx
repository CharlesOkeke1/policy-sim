import { act, useState } from 'react';
import './StateCard.css'; 

interface StateCardProps {
    luck: "Even start" | "Tough start" | "Strong start";
    stateName: string;
    population: number;
    productivity: number;
    stability: number;
    activeStep: number;
    step: number;
    windowWidth: number;
    onClick: () => void;
}

export const StateCard = ({luck, stateName, population, productivity, stability,
    onClick, step, activeStep, windowWidth}: StateCardProps) => {

    // I mean i can do this because population can, at the moement only be between this range
    const formatPopulation = (population: number): string => {
        if (population < 1) return population * 1000 + "K";
        else return population  + "M";
    };
    const border = step === activeStep ? "2px solid var(--btn-primary-bg)" : "1px solid var(--line)";
    let color = "";

    switch (luck) {
        case "Strong start": 
            color = "var(--status-good)";
            break;
        case "Even start": 
            color = "var(--status-warn)";
            break;
        case "Tough start": 
            color = "var(--status-bad)";
            break;
    }

    const isMobile = windowWidth < 768;

    return (
        <div className='stateCardComponent' style={{border: border}} onClick={() => onClick()}>
            <div className='state_card_header'>
                <p className='state_card_header_text'>{stateName}</p>
                <div className='circular_container'>
                    <input 
                    type='checkbox' 
                    className='circular_checkbox'
                    style={{cursor: 'pointer'}}
                    checked={step === activeStep}
                    onChange={() => onClick()}/>
                </div>
            </div>
            <p className='state_luck' style={{color: color}}>{luck}</p>
            <div className='state_card_stats'>
                <div className='state_card_stat'>
                    <p className='state_card_stat_label'>{isMobile ? "Pop." : "Population"}</p>
                    <p className='state_card_stat_value'>{formatPopulation(population)}</p>
                </div>
                <div className='state_card_stat'>
                    <p className='state_card_stat_label'>{isMobile ? "Prod." : "Productivity"}</p>
                    <p className='state_card_stat_value'>{productivity}</p>
                </div>
                <div className='state_card_stat'>
                    <p className='state_card_stat_label'>{isMobile ? "Stab." : "Stability"}</p>
                    <p className='state_card_stat_value'>{stability}%</p>
                </div>
            </div>
        </div>
    )
}
