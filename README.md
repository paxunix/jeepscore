Jeep Score
==========

My friends and I play a game:  how many Jeep Wranglers will we see today?

I got tired of keeping track of everyone's guesses and the count of how many
Wranglers we've seen.  So I made the computer do it for me.

You can view your [gameboard here](https://paxunix.github.io/jeepscore/jeepscore.html).


The Rules
=========

Whatever rules you want.  The way _we_ play is like this:

1. If you see a Jeep, call it out.  You're not trying to see more than the
   next person.  If anyone sees one, it counts +1 for everyone.

2. No double-counting.  If you see the same Jeep over and over again, it
   only counts once.  If more than one person sees the same Jeep, it only
   counts once.

3. No dealership Jeeps.  It has to be owned by a person, as best as you can
   tell.  It wouldn't be fair if you could count 50 more Jeeps because you
   happened to drive by a dealership.

4. Any other rules you want.  Only red Jeeps.  Only lifted Jeeps.  Only TJs.
   Only Jeeps when we're not in Moab during Easter Jeep Safari.  And so
   on...


How To Play
===========

Someone's in charge of the game--it doesn't matter who, they'll just need to
browse to the game link on their phone:

[Gameboard](https://paxunix.github.io/jeepscore/jeepscore.html)

Everyone agrees on the time-frame of the game:  the whole day, the next
hour, the entire vacation, whatever.  You can have multiple games going at
the same time if you want.

Everyone agrees who's playing.

The order of player entry doesn't matter.

Each person taps Add Player, enters their name and a bid in whole Jeeps
(zero is allowed), then taps Bid! to confirm. The game hides the bid before
the next player takes the phone. Once every player has confirmed, tap Start
to reveal the bids. Remove any unused player row before starting.

Once the game is started it's active until you tap End.  If you've ended a
game you cannot restart it.

With Spread Split, the rows with each player name are highlighted:  yellow means the count has
not yet reached that player's minimum.  Green means the count is within that
player's bid range.  Red means the count has exceeded that player's maximum.
When the game ends, the board lists all winners or shows “No winning bid.”

Tap + above the count, or the count itself, to add one. Tap − below the
count to subtract one.

Choose the scoring rule in New Game. Median Deviation is the default. Starting
the game locks its rule for play and for the saved result.

Below the count area are some game-management options.  It's okay to start a
new game while a game is currently going on--you won't lose the existing
one.

The bottom-most section shows which games are saved on your phone.  There is
a maximum of 50, above which the oldest games will be automatically deleted.

You can delete all games, or check the boxes to delete specific games.  A
prompt will confirm you are sure you want to delete before doing so.

Clicking the Load button will load the checked game and it will replace the
active game in the above panel.  Your previous game is not lost, it is just
no longer the active game--you can always load it back in.

By default, the game is named based on the date and time it was started.
The row prefixed with an arrow (➔) indicates the current (visible) game.
The Rename button will let you rename the game.  Along with the game name, the
number of players in the game is shown, together with that game's current
count.

Clicking the End button will prompt you to end the current game.  Once
ended, that game count can no longer be updated and the background is
changed to grey to distinguish finished games from ongoing games.  There is
no way to restart a game that has been ended.


Scoring Algorithms
==================

**Spread Split**

The difference between the highest and lowest bid (the spread) is divided
across each player (the split, rounded down) and their range is their bid
plus or minus the split.  For example, if player A bids 10, and player B
bids 20, and player C bids 22, the spread is 12 (highest bid 22 - lowest
bid 10) and the split is 4 (spread 12 / 3 players).  So:

Player A's range is 6 (bid 10 - split 4) to 14 (bid 10 + split 4)

Player B's range is 16 (bid 20 - split 4) to 24 (bid 20 + split 4)

Player C's range is 18 (bid 22 - split 4) to 26 (bid 22 + split 4)

If the count is within the player's range, that player is a winner.

**Median Deviation**

Find the median of all bids. For an even number of bids, use the
average of the two middle bids. Find the distance from each bid to
that median, then use the median of those distances, rounded down, as
the tolerance around each player's bid.  This scoring method tends to
reduce the weight of extreme outliers while still taking their bid
into account.

For example, if Player A bids 30, Player B bids 60, Player C bids
150, and Player D bids 600, the median bid is For bids 30, 60, 150,
and 600, the median bid is 105 and the median distance is 60.  So,
Player A's range is 0–90, Player B's is 0–120, Player C's is 90–210,
and Player D's is 540–660. The 600 bid keeps its own range but has
less effect on the other players' ranges than it would under Spread
Split.

**Price Is Right**

Like in the game show, the winner is the player whose bid is closest
to the count without going over. Players tied for the best eligible bid
share the win. If all bids exceed the count, everyone loses.


A Few Other Details
============

For offline play, open the gameboard before your trip and tap **Download
playable copy**. Open the downloaded HTML file to start your game. To resume,
reopen the same file, select the game under Saved Games, and tap Load. The
hosted page and downloaded copy keep separate saves. Chrome’s Save page
command can create a snapshot with inactive buttons.

You can have more than one game in progress, but can only have one visible
at a time.

The game only runs on your device (phone, computer, etc.) and all the games
you play are saved there.

No identification.

No cloud.

No tracking.

No spying.

No ads.

No nagging.

No popups.

No micropayments.

There's a link at the bottom of the gameboard to Github, where this project
is based online.  You can tell me about problems there.  I make no promises
about fixing anything you don't like about it.


Development
===========

Run `make build` to produce `dist/jeepscore.html`. Open that file directly
in a browser. The source is already a complete game, so the build copies it
byte for byte. It requires Make and standard shell tools.

For development, install Make, Node.js 20 or newer, and npm. From a fresh
checkout, run:

```sh
make init      # Check the development tools.
make install   # Install locked packages and the matching Chromium headless shell.
make test      # Build the local HTML and test it offline.
```

Use `make help` to list the targets. Use `make run` to open the built file in your desktop browser. To select
a browser, use a command such as `make run BROWSER=firefox`.

The first installation needs internet access. If Playwright reports missing
Linux system libraries, run `./node_modules/.bin/playwright install-deps chromium`
and retry. The Make targets follow the [Commake conventions](https://niallbunting.com/commake/).
