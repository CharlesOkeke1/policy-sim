import './NewGame.css';
import { StateCard } from '../shared/StateCard';
import rightArrow from '../assets/arrow-right.svg';
import { useLocation, useNavigate } from 'react-router';
import { DifficultyCard } from '../shared/DifficultyCard';
import { useEffect, useState } from 'react';
import { LengthElement } from '../shared/LengthElement';
import { customFetch, produrl } from '../utils/FetchWrapper';
import { FaArrowRight, FaDice, FaDiceFive } from 'react-icons/fa6';
import { CustomIcon } from '../shared/Icon';
import type { IconType } from 'react-icons';
import PageLoader from '../shared/PageLoader';
import type { ChildProps } from '../pages/Home';
import { useGameData } from '../services/GameDataKeys';


type Length = {
  color: string;
  fontWeight: string;
  bgColor: string;
}

export interface Difficulty {
  difficulty: string;
  explanation: string
}

export const NewGame = ({setActiveStep, setNavBarMinimized, windowWidth}: ChildProps) => {
  const router = useNavigate();
  const location = useLocation();
  const isGameRanked = location?.state?.isRanked
  const [activeDifficulty, setActiveDifficulty] = useState<number>(0);
  const [activeState, setActiveState] = useState<number>(0);
  const [chosenState, setChosenState] = useState<any>(null);
  const [isRanked, setIsRanked] = useState(location?.state ? isGameRanked : false);
  const [chosenDifficulty, setChosenDifficulty] = useState<Difficulty>();
  const [activeLength, setActiveLength] = useState<number>(0);
  const [chosenLength, setChosenLength] = useState(1);
  const [seed, setSeed] = useState(location?.state ? 0 : 1234);
  const [luckColor, setLuckColor] = useState("");
  const [diceIcon, setDiceIcon] = useState<IconType>(() => FaDiceFive);
  const [statesQuery, difficultyQuery] = useGameData();
  const isMobile = windowWidth && windowWidth >= 768;

  useEffect(() => {
    setNavBarMinimized(true);
  }, []);

  const statesList = statesQuery.data ?? [];
  const difficultyList = difficultyQuery.data ?? [];
  const loading = statesQuery.isPending || difficultyQuery.isPending;

  useEffect(() => {
    setChosenState(statesList[activeState]);
    setChosenDifficulty(difficultyList[activeDifficulty]);
  }, [statesList, activeState, difficultyList, activeDifficulty]);

  useEffect(() => {
    switch (chosenState?.luck) {
      case "Strong start": 
        setLuckColor("var(--status-good)");
        break;
      case "Even start": 
        setLuckColor("var(--status-warn)");
        break;
      case "Tough start": 
        setLuckColor("var(--status-bad)");
        break;
      default:
        setLuckColor("");
    }
  }, [chosenState]);
  
  function generateRandomSeed() {
    setDiceIcon(() => FaDice);
    
    setTimeout(() => {
      setDiceIcon(() => FaDiceFive);
      const s = Math.floor(Math.random() * 1000000) + 1;
      setSeed(s);
    }, 250);

    setDiceIcon(() => FaDice);
    
  }

  function startGame() {
    router(`/game`, {
      state: {
        seed: seed,
        state: chosenState,
        difficulty: chosenDifficulty?.difficulty,
        noOfRounds: chosenLength * 12,    
        noOfStates: statesList.length,
        isInit: true
      }
    });
  }

  useEffect(() => {
    if (isRanked) {
      setSeed(0);
    }
  }, [isRanked]);

  return (
    <>
      {
        loading ? 
        <PageLoader/>
        :
        <div className='newgame'>
          <div className='dashboard_row'>
            <div className='dashboard_text'>
              <p className='dashboard_main'>New game</p>
              <p style={{textWrap: 'wrap'}}>Pick the city you will govern. The computer runs the other seven.</p>
            </div>
          </div>

          <div className='new_game_block'>
            <div className='new_game_left'>
              <div className='choose_city'>
                <div>
                  <div style={{display: 'flex', gap: 'var(--gap-sm)', alignItems: 'center'}}>
                    <p className='new_game_step_number'>01</p>
                    <p className='chart_header'>Choose your city</p>
                  </div>
                  <p className='chart_sub_header' style={{fontWeight: 'var(--weight-medium)'}}>Each city has its own baseline economic conditions</p>
                </div>

                <div className='states'>
                  {
                    statesList.map((state, index) => (
                      <StateCard luck={state.luck} stateName={state.name} population={state.population} productivity={state.productivity}
                      stability={state.stability} step={index} activeStep={activeState} onClick={() => setActiveState(index)} windowWidth={windowWidth}/>
                    ))
                  }
                </div>
              </div>  

              <div className='choose_city'>
                <div>
                  <div style={{display: 'flex', gap: 'var(--gap-sm)', alignItems: 'center'}}>
                    <p className='new_game_step_number'>02</p>
                    <p className='chart_header'>Difficulty</p>
                  </div>
                  <p className='chart_sub_header'>How well the computer governs the other seven cities.</p>
                </div>
                <div className='difficulty_row'>
                  {
                    difficultyList.map((diff, index) => (
                      <DifficultyCard difficulty={diff.difficulty} explanation={diff.explanation} 
                      step={index} activeStep={activeDifficulty} onClick={() => setActiveDifficulty(index)}/>
                    ))
                  }
                </div>
              </div>

              <div className='choose_city'>
                <div style={{display: 'flex', gap: 'var(--gap-sm)', alignItems: 'center'}}>
                  <p className='new_game_step_number'>03</p>
                  <p className='chart_header'>Length and seed</p>
                </div>
                <p className='chart_sub_header'>One round is one month. Pick a preset or set your own length. The same seed always produces the same starting world. <strong>Ranked games will use server generated seeds.</strong></p>
                <div className='length_and_seed_row'>
                  <div className='length_container'>
                    <div className='length_obj'>
                      <LengthElement step={0} activeStep={activeLength} years={10} onClick={() => {setActiveLength(0); setChosenLength(10)}} windowWidth={windowWidth}/>
                      <LengthElement step={1} activeStep={activeLength} years={20} onClick={() => {setActiveLength(1); setChosenLength(20)}} windowWidth={windowWidth}/>
                      <LengthElement step={2} activeStep={activeLength} years={30} onClick={() => {setActiveLength(2); setChosenLength(30)}} windowWidth={windowWidth}/>
                      <input 
                        className='custom_length' 
                        placeholder='Custom...'
                        value={chosenLength}
                        type='number'
                        onChange={(event) => {
                          const val = event.target.value;
                          setChosenLength(Number(val));
                        }}
                      />
                    </div>
                  </div>
                  <div className='seed_container'>
                    <p style={{fontSize: '14px', color: 'var(--text-secondary)'}}>Seed {
                      isMobile ? 
                      "(1 - 1 million)" : ""
                    }</p>
                    <div className='seed_row'>
                      <div className='seed_input_container'>
                        <input 
                        placeholder='Random'
                        className='seed_input'
                        value={seed}
                        type='number'
                        onChange={(event) => {
                          const val = event.target.value;
                          setSeed(Number(val.trim()));
                        }}
                        />
                      </div>
                      {
                        isMobile ?
                        <div className='random_seed_container' onClick={() => generateRandomSeed()}>
                          <div style={{marginTop: '3px'}} className='dice_icon'>
                            <CustomIcon icon={diceIcon} strokeWidth={30} variant="circular" size={"var(--text-stat)"}/>
                          </div>
                        </div>

                        :
                        ""
                      }
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className='new_game_right'>
              <div className='your_game'>
                <p className='recent_games_text'>Your game</p>
                <div className='chosen_state_container'>
                  <div className='state_initials'>
                    <p style={{fontWeight: 'var(--weight-semibold)'}}>
                      { chosenState ? chosenState?.initials : "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className='chosen_state_name'>
                      { chosenState ? chosenState?.name : "N/A"}
                  </p>
                    <p className='chosen_state_diff' style={{color: luckColor}}>
                      { chosenState ? chosenState?.luck : "N/A"}
                    </p>
                  </div>
                </div>
                <div className='your_game_summary_item'>
                  <p>Difficulty</p>
                  <p>{ chosenDifficulty ? chosenDifficulty?.difficulty : "N/A" }</p>
                </div>
                <div className='your_game_summary_item'>
                  <p>Length</p>
                  <p>{chosenLength*12} months · {chosenLength} years</p>
                </div>
                <div className='your_game_summary_item'>
                  <p>Rivals</p>
                  <p>7 computer governors</p>
                </div>
                <div className='your_game_summary_item'>
                  <p>Seed</p>
                  <p>{seed}</p>
                </div>
                <div className='your_game_summary_item'>
                  <p>Ranked Game</p>
                  <label className="switch">
                    <input className="switch__input" type="checkbox" role="switch" name="isRanked"
                    checked={isRanked}
                    onChange={(e) => setIsRanked(e.target.checked)}/>
                  </label>
                </div>
                <div className='startGameBtnContainer' onClick={() => startGame()}>
                  <button className='startGameBtn'>
                    <p>Start Game</p>
                  </button>
                  <div style={{marginTop: '3px'}}>
                    <CustomIcon icon={FaArrowRight} fill='var(--btn-primary-text)' strokeWidth={10} variant="circular" size={"var(--text-stat)"}/>
                  </div>
                </div>
                <p className='button_supporting'>Your game saves every month. You can leave and resume it from 
                  <a style={{textDecoration: 'underline', fontWeight: 'var(--weight-semibold)'}}
                    onClick={() => router("/home/my-games")}>
                    My Games.
                  </a>
                </p>
              </div>
            </div>
          </div>            
        </div>
      }
    </>
  )
}