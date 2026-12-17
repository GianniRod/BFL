import { useEffect, useRef } from 'react';
import { initScoreboard } from './scoreboardEngine';
import './Scoreboard.css';

const SALIDA = '/scoreboard/salida';

function Bug() {
    return (
        <div className="fit" id="fit">
            <div className="bugwrap" id="bugwrap">
                <div className="bug" id="bug">
                    <div className="bar" id="bar">
                        <div className="cap l"><img src="/scoreboard/bfl.png" alt="BFL Brasil" /></div>
                        <div className="side a">
                            <div className="stripe" id="stA"></div>
                            <div className="crest" id="crA"><img id="lgA" alt="" /></div>
                            <div className="nm"><b id="nmA"></b><div className="tos" id="toA"><i></i><i></i><i></i></div></div>
                            <div className="grow"></div>
                            <div className="poss" id="poA"><svg width="8" height="12" viewBox="0 0 7 10" aria-hidden="true"><path d="M7 0 0 5 7 10z" fill="#fff" /></svg></div>
                            <div className="sc" id="scA"><span></span></div>
                        </div>
                        <div className="mid"><div className="clk" id="clk">12:00</div><div className="sub"><span id="qtr">1ST</span><span id="pc">:40</span></div></div>
                        <div className="side b">
                            <div className="stripe" id="stB"></div>
                            <div className="crest" id="crB"><img id="lgB" alt="" /></div>
                            <div className="nm"><b id="nmB"></b><div className="tos" id="toB"><i></i><i></i><i></i></div></div>
                            <div className="grow"></div>
                            <div className="poss" id="poB"><svg width="8" height="12" viewBox="0 0 7 10" aria-hidden="true"><path d="M0 0 7 5 0 10z" fill="#fff" /></svg></div>
                            <div className="sc" id="scB"><span></span></div>
                        </div>
                        <div className="cap r"></div>
                        <div className="ban" id="ban"><div className="bg" id="banbg"></div><img className="big" id="banbig" alt="" /><img className="lg l" id="banl" alt="" /><img className="lg r" id="banr" alt="" /><strong id="bantx">TOUCHDOWN</strong></div>
                    </div>
                    <div className="tab" id="tab">1ST &amp; 10</div>
                </div>
            </div>
        </div>
    );
}

function Scoreboard({ output = false }) {
    const rootRef = useRef(null);

    useEffect(() => initScoreboard(rootRef.current, output), [output]);

    // La salida para la transmisión va sobre fondo transparente.
    useEffect(() => {
        if (!output) return;
        document.documentElement.classList.add('sb-transparent');
        return () => document.documentElement.classList.remove('sb-transparent');
    }, [output]);

    if (output) {
        return (
            <div className="sb sb-out" ref={rootRef}>
                <section className="stage" id="stage"><Bug /></section>
            </div>
        );
    }

    return (
        <div className="sb" ref={rootRef}>
            <div className="page-header">
                <div>
                    <div className="page-eyebrow">En vivo</div>
                    <h2 className="page-title">Scoreboard</h2>
                </div>
                <div className="sb-actions">
                    <select id="bgsel" aria-label="Fondo de la vista previa">
                        <option value="">Fondo oscuro</option>
                        <option value="green">Fondo verde (chroma)</option>
                        <option value="clear">Fondo transparente</option>
                    </select>
                    <a id="outlink" className="sb-out-link" href={SALIDA} target="_blank" rel="noopener">Abrir salida</a>
                </div>
            </div>

            <section className="stage" id="stage"><Bug /></section>

            <div className="ctl">
                <section className="card" id="cardA"></section>
                <section className="card" id="cardB"></section>

                <section className="card">
                    <h2>Reloj</h2>
                    <div className="row">
                        <input className="clockin" id="clockin" defaultValue="12:00" aria-label="Tiempo de juego (mm:ss)" />
                        <button id="setclk">Fijar</button>
                        <button id="runclk" className="go">Iniciar</button>
                    </div>
                    <div className="row">
                        <button data-adj="-60">−1 min</button><button data-adj="-1">−1 s</button><button data-adj="1">+1 s</button><button data-adj="60">+1 min</button>
                        <button data-preset="720">12:00</button><button data-preset="900">15:00</button>
                    </div>
                    <div className="row"><label>Play clock</label>
                        <button data-pc="40">40</button><button data-pc="25">25</button><button id="runpc">Iniciar</button><button id="hidepc">Ocultar</button>
                    </div>
                    <p className="hint">Barra espaciadora: iniciar o pausar el reloj de juego.</p>
                </section>

                <section className="card">
                    <h2>Cuarto y down</h2>
                    <div className="seg" id="qseg"></div>
                    <div className="seg" id="dseg"></div>
                    <div className="row">
                        <label htmlFor="dist">Yardas</label><input id="dist" type="number" min="1" max="99" defaultValue="10" style={{ width: 90 }} />
                        <button id="goal">&amp; Goal</button>
                        <button id="hidetab">Ocultar down</button>
                    </div>
                    <h2>Penalidad</h2>
                    <div className="row"><button id="flagbtn" className="fl">Tirar flag</button></div>
                </section>

                <section className="card">
                    <h2>Partido</h2>
                    <div className="row"><button id="undo">Deshacer último punto</button><button id="reset">Nuevo partido</button></div>
                    <p className="hint">Para la transmisión, “Abrir salida” abre solo el scoreboard en otra pestaña. Se actualiza en vivo desde este panel si los dos están abiertos en el mismo navegador.</p>
                </section>
            </div>
        </div>
    );
}

export default Scoreboard;
