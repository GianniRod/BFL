
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import Header from './components/Header';
import TeamsList from './components/TeamsList';
import FixtureBuilder from './components/FixtureBuilder';
import MatchList from './components/MatchList';
import Palmares from './components/Palmares';
import Liga from './components/Liga';
import Cup from './components/Cup';
import Playoffs from './components/Playoffs';
import Scoreboard from './components/Scoreboard';

function Layout() {
  return (
    <div className="app-container">
      <Header />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Salida del scoreboard para la transmisión: sin menú ni fondo */}
        <Route path="/scoreboard/salida" element={<Scoreboard output />} />
        <Route element={<Layout />}>
          <Route path="/" element={<TeamsList />} />
          <Route path="/fixture" element={
            <div className="fixture-page">
              <FixtureBuilder />
              <MatchList />
            </div>
          } />
          <Route path="/palmares" element={<Palmares />} />
          <Route path="/liga" element={<Liga />} />
          <Route path="/cup" element={<Cup />} />
          <Route path="/playoffs" element={<Playoffs />} />
          <Route path="/scoreboard" element={<Scoreboard />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
