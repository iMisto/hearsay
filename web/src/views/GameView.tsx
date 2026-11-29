import { useGameScreen } from "../hooks/useGameScreen";
import { GameScreen } from "../screens/GameScreen";

export function GameView() {
	return <GameScreen {...useGameScreen()} />;
}
