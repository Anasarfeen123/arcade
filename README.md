<div align="center">

# Anas's Arcade

Snake, Tetris, Brick Breaker and the Game of Life in your browser. They play themselves until you take over.

[![Play in your browser](https://img.shields.io/badge/Play%20in%20your%20browser-a84b00?style=for-the-badge)](https://anasarfeen123.github.io/arcade/)

[![Licence: MIT](https://img.shields.io/badge/licence-MIT-59636e)](LICENSE)

![Four games side by side on a navy grid, each being played by its own bot, under the word ARCADE spelled in blocks](docs/screenshot.png)

</div>

I first wrote these in Python with Pygame. This version keeps their look and their quirks, works on phones, and gives every game a bot.

| Game | What's in it | Python original |
|---|---|---|
| Snake | Play, race the bot to 10, or watch it fill the board | [snake](https://github.com/Anasarfeen123/snake) |
| Tetris | A tall 10 × 25 board, with a bot that clears hundreds of lines | [tetris](https://github.com/Anasarfeen123/tetris) |
| Brick Breaker | Extra balls, slow-down, extra lives, and a Dash that ploughs through bricks | [breakout](https://github.com/Anasarfeen123/breakout) |
| Game of Life | Eight rules, and cells that change colour as they age | [convoy_gol](https://github.com/Anasarfeen123/convoy_gol) |

## Controls

| Game | Keys | Touch |
|---|---|---|
| All | <kbd>Space</kbd> start or pause, <kbd>Esc</kbd> back to all games | Tap to start |
| Snake | Arrows, <kbd>V</kbd> show the bot's path, <kbd>R</kbd> restart | Swipe |
| Tetris | Arrows, <kbd>V</kbd> drop, <kbd>E</kbd> outline, <kbd>R</kbd> restart | Buttons |
| Brick Breaker | Mouse or arrows, <kbd>Space</kbd> launch, <kbd>P</kbd> pause, <kbd>R</kbd> restart | Slide, let go to launch |
| Game of Life | Draw, <kbd>1</kbd>–<kbd>8</kbd> rule, <kbd>R</kbd> random, <kbd>C</kbd> clear | Draw |

## How the bots think

- **Snake** finds the shortest path to the food, then checks it could still reach its own tail afterwards. If not, it takes the long way round. In a race it skips that check, so you can beat it.
- **Tetris** tries every turn and column, and picks the one that leaves the lowest, flattest board with the fewest holes.
- **Brick Breaker** follows the lowest falling ball, and aims a little off-centre to vary its shots.

## Run it

Plain JavaScript with no dependencies. Each game is one file in `site/games/`.

```bash
git clone https://github.com/Anasarfeen123/arcade.git
cd arcade
python3 -m http.server -d site     # then open http://localhost:8000
npm test
```

## Credits

Made by Anas Arfeen. The code is [MIT licensed](LICENSE). The Tetris music is by [Krzysztof Szymanski](https://pixabay.com/users/djartmusic-46653586/) and its sound effects are by [floraphonic](https://pixabay.com/users/floraphonic-38928062/), both from Pixabay under its own licence.
