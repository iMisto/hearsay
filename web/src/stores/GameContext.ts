import { createContext, useContext } from "react";
import { createGame, type Game } from "./game";

// One game per page. Stories provide their own, built on a scripted server.
const GameContext = createContext<Game>(createGame());

export const GameProvider = GameContext.Provider;
export const useGame = () => useContext(GameContext);
