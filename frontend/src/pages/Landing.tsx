import "../styles/Landing.css";

// Markup only: swap the placeholder text for data when you wire it up.
// Links are plain <a href> paths; swap them for your router's <Link> if you use one.
export default function Landing() {
    return (
        // "auth" brings in the --auth-* tokens, which app.css only defines on .auth (it adds no layout)
        <div className="landing auth">

            {/* Nav */}
            <header className="ld-wrap">
                <div className="ld-topbar">
                    <a href="/" className="ld-brand">
                        <span className="ld-brand__mark" aria-hidden="true">P</span>
                        <span className="ld-brand__name">POLICYSIM</span>
                    </a>
                    <nav className="ld-nav" aria-label="Main">
                        <a href="/how-to-play" className="ld-nav__link">How to play</a>
                        <a href="/rankings" className="ld-nav__link">Rankings</a>
                        <a href="/sign-in" className="ld-nav__link">Sign in</a>
                        <a href="/sign-up" className="ld-btn ld-btn--primary ld-btn--sm">Create account</a>
                    </nav>
                </div>
            </header>

            <main>

                {/* Hero */}
                <section className="ld-wrap ld-hero">
                    <div className="ld-hero__text">
                        <p className="ld-eyebrow">An economic policy game</p>
                        <h1 className="ld-hero__title">Run a city's economy.<br />See if it holds.</h1>
                        <p className="ld-hero__lede">
                            Set taxes, spending and investment for one of eight UK cities, month by month, for twenty years.
                            Seven rival cities do the same. Steady growth wins; booms that bust don't.
                        </p>
                        <div className="ld-actions">
                            <a href="/sign-up" className="ld-btn ld-btn--primary">
                                Start your first game
                                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M5 12h14M13 6l6 6-6 6" />
                                </svg>
                            </a>
                            <a href="/how-to-play" className="ld-btn ld-btn--outline">How to play</a>
                        </div>
                        <p className="ld-hero__note">Free. Plays in your browser.</p>
                    </div>

                    {/* A month in the game, drawn from the real game screen */}
                    <figure className="ld-preview">
                        <div className="ld-preview__card">
                            <div className="ld-preview__head">
                                <div className="ld-preview__city">
                                    <span className="ld-preview__monogram" aria-hidden="true">Man</span>
                                    <div>
                                        <p className="ld-preview__name">Manchester</p>
                                        <p className="ld-preview__month">Month <span className="ld-mono">141</span> of 240</p>
                                    </div>
                                </div>
                                <div className="ld-preview__rank">
                                    <p className="ld-preview__place">#3<span className="ld-preview__of"> / 8</span></p>
                                    <p className="ld-preview__delta">▲ 0.8 score</p>
                                </div>
                            </div>

                            <dl className="ld-preview__stats">
                                <div className="ld-preview__stat">
                                    <dt>Real growth</dt>
                                    <dd>1.7%</dd>
                                </div>
                                <div className="ld-preview__stat">
                                    <dt>Inflation</dt>
                                    <dd className="is-warn">3.8%</dd>
                                </div>
                                <div className="ld-preview__stat">
                                    <dt>Unemployment</dt>
                                    <dd>4.6%</dd>
                                </div>
                                <div className="ld-preview__stat">
                                    <dt>Debt / GDP</dt>
                                    <dd>71%</dd>
                                </div>
                            </dl>

                            <div className="ld-preview__foot">
                                <p className="ld-preview__label">This month's policy</p>
                                <div className="ld-preview__policy">
                                    <span className="ld-preview__policy-name">Raise taxes</span>
                                    <span className="ld-preview__policy-change">Tax rate 24% → 25%</span>
                                </div>
                            </div>
                        </div>
                        <figcaption className="ld-preview__caption">Inflation is over target. Raising taxes cools demand, but costs stability.</figcaption>
                    </figure>
                </section>

                {/* Game facts */}
                <section className="ld-facts" aria-label="The game in numbers">
                    <div className="ld-wrap ld-facts__grid">
                        <div className="ld-fact">
                            <p className="ld-fact__value">8</p>
                            <p className="ld-fact__label">UK cities, each starting with a different economy</p>
                        </div>
                        <div className="ld-fact">
                            <p className="ld-fact__value">240</p>
                            <p className="ld-fact__label">months a game, one policy decision each</p>
                        </div>
                        <div className="ld-fact">
                            <p className="ld-fact__value">8</p>
                            <p className="ld-fact__label">policies, from tax cuts to debt restructuring</p>
                        </div>
                        <div className="ld-fact">
                            <p className="ld-fact__value">1</p>
                            <p className="ld-fact__label">global ranking, judged like for like</p>
                        </div>
                    </div>
                </section>

                {/* 01 How a game works */}
                <section className="ld-section" aria-labelledby="ld-how">
                    <div className="ld-wrap ld-section__grid">
                        <div>
                            <p className="ld-eyebrow">01</p>
                            <h2 id="ld-how" className="ld-section__title">How a game works</h2>
                        </div>
                        <ol className="ld-steps ld-span">
                            <li className="ld-step">
                                <span className="ld-step__num">01</span>
                                <span>
                                    <strong className="ld-step__title">Pick a city</strong>
                                    <span className="ld-step__body">Choose one of eight UK cities. The other seven are run by the computer, and every city starts with a different economy.</span>
                                </span>
                            </li>
                            <li className="ld-step">
                                <span className="ld-step__num">02</span>
                                <span>
                                    <strong className="ld-step__title">Choose a policy each month</strong>
                                    <span className="ld-step__body">Raise or cut taxes, expand spending, invest in infrastructure, support households, or restructure debt. Or hold steady.</span>
                                </span>
                            </li>
                            <li className="ld-step">
                                <span className="ld-step__num">03</span>
                                <span>
                                    <strong className="ld-step__title">Watch it respond, then get ranked</strong>
                                    <span className="ld-step__body">Growth, inflation, unemployment, debt and stability move. After twenty years you're ranked against the other seven, and against every player worldwide.</span>
                                </span>
                            </li>
                        </ol>
                    </div>
                </section>

                {/* 02 What makes it different */}
                <section className="ld-section ld-section--ruled" aria-labelledby="ld-different">
                    <div className="ld-wrap ld-section__grid">
                        <div>
                            <p className="ld-eyebrow">02</p>
                            <h2 id="ld-different" className="ld-section__title">Not a toy economy</h2>
                        </div>
                        <div className="ld-features ld-span">
                            <div className="ld-feature">
                                <h3 className="ld-feature__title">The books always balance</h3>
                                <p className="ld-feature__body">The engine is built on a stock-flow consistent model from Godley and Lavoie. Every payment is someone else's receipt, so money never appears or vanishes.</p>
                            </div>
                            <div className="ld-feature">
                                <h3 className="ld-feature__title">Same seed, same world</h3>
                                <p className="ld-feature__body">Each game is reproducible from its seed. Replay a game to try a different strategy against exactly the same starting conditions.</p>
                            </div>
                            <div className="ld-feature">
                                <h3 className="ld-feature__title">Steady beats spiky</h3>
                                <p className="ld-feature__body">Your score rewards progress you can sustain. A boom that ends in a crash scores worse than slow, steady growth.</p>
                            </div>
                            <div className="ld-feature">
                                <h3 className="ld-feature__title">Ranked like for like</h3>
                                <p className="ld-feature__body">Each game is compared with players who had the same city and difficulty, so a hard start never counts against you.</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 03 Rankings teaser */}
                <section className="ld-section ld-section--ruled ld-section--surface" aria-labelledby="ld-leaders">
                    <div className="ld-wrap ld-section__grid">
                        <div>
                            <p className="ld-eyebrow">03</p>
                            <h2 id="ld-leaders" className="ld-section__title">The best governors right now</h2>
                            <a href="/rankings" className="ld-arrow-link">
                                See the full rankings
                                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M5 12h14M13 6l6 6-6 6" />
                                </svg>
                            </a>
                        </div>
                        <div className="ld-table-wrap ld-span">
                            <table className="ld-table">
                                <thead>
                                    <tr>
                                        <th scope="col" className="ld-table__rank">Rank</th>
                                        <th scope="col">Player</th>
                                        <th scope="col" className="num">Rating</th>
                                        <th scope="col" className="num">Finished 1st</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td className="ld-mono">#1</td>
                                        <th scope="row">Amara <span className="ld-table__handle">@amara_k</span></th>
                                        <td className="num ld-mono">93.8</td>
                                        <td className="num ld-mono ld-table__muted">141</td>
                                    </tr>
                                    <tr>
                                        <td className="ld-mono">#2</td>
                                        <th scope="row">Tomasz <span className="ld-table__handle">@tomasz.w</span></th>
                                        <td className="num ld-mono">92.1</td>
                                        <td className="num ld-mono ld-table__muted">102</td>
                                    </tr>
                                    <tr>
                                        <td className="ld-mono">#3</td>
                                        <th scope="row">Priya <span className="ld-table__handle">@priyanomics</span></th>
                                        <td className="num ld-mono">91.7</td>
                                        <td className="num ld-mono ld-table__muted">198</td>
                                    </tr>
                                    <tr>
                                        <td className="ld-mono">#4</td>
                                        <th scope="row">Jonah <span className="ld-table__handle">@jonah_f</span></th>
                                        <td className="num ld-mono">90.2</td>
                                        <td className="num ld-mono ld-table__muted">51</td>
                                    </tr>
                                    <tr>
                                        <td className="ld-mono">#5</td>
                                        <th scope="row">Elena <span className="ld-table__handle">@elena_m</span></th>
                                        <td className="num ld-mono">89.9</td>
                                        <td className="num ld-mono ld-table__muted">77</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                {/* Final call */}
                <section className="ld-cta" aria-labelledby="ld-cta-title">
                    <div className="ld-wrap ld-cta__inner">
                        <h2 id="ld-cta-title" className="ld-cta__title">Build.<br />Govern.<br />Prosper.</h2>
                        <div className="ld-cta__actions">
                            <a href="/sign-up" className="ld-btn ld-btn--light">
                                Create a free account
                                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M5 12h14M13 6l6 6-6 6" />
                                </svg>
                            </a>
                            <p className="ld-cta__signin">Already playing? <a href="/sign-in">Sign in</a></p>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="ld-wrap ld-footer">
                <p>© 2026 PolicySim · Built by <a href="https://charlesokeke.com">Charles Okeke</a></p>
                <nav className="ld-footer__links" aria-label="Footer">
                    <a href="/how-to-play">How to play</a>
                    <a href="/rankings">Rankings</a>
                    <a href="/privacy">Privacy</a>
                    <a href="/terms">Terms</a>
                </nav>
            </footer>
        </div>
    );
}
