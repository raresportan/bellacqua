# Bellacqua

A city-building game set on a Venetian lagoon: place houses, bridges and markets, balance taxes, food and services, and complete twenty charters.

[Play in browser](https://raresportan.github.io/bellacqua/)

![Bellacqua gameplay screenshot](Lagoon.png)

## Install for offline play

Open [the browser game](https://raresportan.github.io/bellacqua/) while online. Use the install option in Chrome or Edge, or **File → Add to Dock** in Safari on Mac. Open the installed game once while online. When **Ready to play offline** appears, the game files are stored on your device and you can launch it without a connection.

Open **Bellacqua.app** on macOS. The entire game runs offline. Click the House card or press 1, then choose two open plots to finish the first charter. The campaign starts with 48 residents, eight houses and a functioning port. All twenty charters lead into continued free play on the same 21 × 21 lagoon.

## Public services and charters

Open **Civilian → Services** with **S**. Dot colours under homes show access to education (blue), health care (green) and entertainment (red). Gold dots preview homes that would gain coverage. Coverage counts each working home once per service, even where districts overlap. Distance uses steps along the two grid axes. Improvements extend reach by one step.

| Service | 3 steps | 5 steps | Effect |
| --- | --- | --- | --- |
| Education | School | Academy | Two extra crowns per covered home each season |
| Health | Clinic | Hospital | One extra arrival slot per two covered homes and faster local repairs |
| Entertainment | Theatre | Carnival | Three appeal and one ticket crown per covered home. A working carnival doubles ticket income citywide. |

Click **Coverage** for the citywide totals. Press **J** or click the active charter to browse all 20 goals and rewards. Existing saves that completed the first eight begin at charter nine. The last charter requires four consecutive season ends with at least 360 residents, enough food and beds for the whole population, and 20 homes served by all three services.

## Running the city

Each season lasts 24 seconds at normal speed. The ledger shows the next season’s tax income and population change. At the end of each season, the city earns crowns and residents arrive if there are beds and food for them. Crowding and shortages cause departures. Set taxes in the ledger to balance immigration against revenue. Appeal from gardens and landmarks raises the arrival limit.

- Houses have six beds plus two per garden within two steps, up to three gardens. Distance counts steps along either grid axis.
- Each open edge of a fishery feeds seven people. Developing the bank reduces that yield. Mills feed twenty people plus five per nearby garden.
- Markets earn three crowns plus two per nearby house. Improving a market, mill, house or fishery doubles its own output.
- A bridge starts from a bank. Build straight across the other end and keep the sides open. Every plot must stay connected to the bell tower.
- The building preview shows net changes including effects on neighbouring lots. Planning view reveals the numbers under tall buildings.
- Progress saves automatically in your browser or macOS user account. New City asks before replacing your single save.

## Controls

| Key or gesture | Action |
| --- | --- |
| Click a building | Inspect, improve or remove |
| 1 through 8 | Select a civilian building |
| U / X | Improve / remove |
| Esc or right click | Cancel tool or close panel |
| Drag / scroll / H | Pan / zoom / return to centre |
| P / L | Planning view / ledger |
| Z | Undo up to 24 edits within the current season |
| Space | Pause or resume |
| M / N | Toggle sound / lantern light |
| Control Command F | Full screen in the Mac app |

## Build and verification

Run `./build-web.sh` with Python 3 to build the browser game into `dist/`. Serve that directory over HTTP to play locally.

Run `sh build.sh` with the Swift compiler and Python 3 installed on macOS. The Swift shell embeds a local WebKit canvas. All art and music are generated in code. The optional icon rebuild uses `sh make-icon.sh` and Pillow.

Run `sh build.sh test` to exercise the campaign, placement, improvements, demolition, undo, connectivity and save serialization in an isolated window without touching the actual game save. The result prints in the terminal and the window exports check.png.

Cormorant Garamond, Josefin Sans and Alegreya are bundled under the SIL Open Font License. License files are in fonts and in the built app.

## Coastal defense

The first raid arrives after 72 seconds of simulation time. The raid card shows the incoming channel and opens a briefing with **Start raid now**. A 15-second warning returns fast play to normal speed. Use **P** to see expected landings and coverage. A wave takes the direct open-water approach in each lane. Building out along that lane changes the target.

- **9, Barracks** costs 52 crowns and uses five food. Two crews double the damage of two batteries anywhere on the map. One squad intercepts a landing within three tiles per raid. Improvements double the crews and interceptions and extend coverage.
- **0, Battery** costs 68 crowns. It fires automatically within five tiles, even without a crew. Improving it extends range, increases damage and reduces reload time.
- Click a red sail or press **F** for a free explosive salvo. It hits adjacent ships too. During the five-second reload, click a ship to prioritize it for all guns in range. **Track fleet** restores the battle camera.
- Construction and seasons stop during raids. Space pauses combat. Each escaped ship steals crowns and can disable a building for two seasons. Repairs are automatic. Sink ships for prize money and prevent all landings for a bonus.
- Waves alternate west, east and a two-front attack with an armoured flagship. They continue after the last charter. The game saves during each raid and pauses when the window loses focus.

## Civilian and Military tabs

Use **C** for Civilian and **V** for Military. The old number shortcuts still switch to the corresponding tab. Red arrows on the military map show the expected invasion routes.

* A **shipyard** costs 78 crowns and needs an unobstructed route to the open sea. Improve it to host two ships. The map prevents closing its last exit.
* Click the blue **Cutter** or **Frigate** card to commission a ship in the first available berth. A cutter costs 45 and takes 12 seconds. A frigate costs 95 and takes 24 seconds. Construction uses simulation time and pauses during raids and repairs. Inspect the yard to retire its most recent vessel for half price.
* Blue sails patrol automatically during raids. Cutters fire every 2.4 seconds. Frigates fire every 3.8 seconds and damage groups. Click an enemy sail to focus the attack. Vessels divide between channels on two-front raids and return after battle.
* A **sea wall** blocks one landing directly on its plot each raid. An adjacent working wall grants one extra block. Improving it grants another.
* A **beacon** slows raiders within four tiles by 40%. Improve it for five tiles. Overlapping lights do not stack.
* An **arsenal** shortens the manual salvo cooldown by one second per level, down to two seconds.
