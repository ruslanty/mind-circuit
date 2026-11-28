# MIND CIRCUIT

**Play. Learn. Outthink.**

[![Tests](https://github.com/ruslanty/mind-circuit/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/ruslanty/mind-circuit/actions/workflows/tests.yml) [![Release](https://img.shields.io/github/v/release/ruslanty/mind-circuit)](https://github.com/ruslanty/mind-circuit/releases/latest) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[**Play online →**](https://ruslanty.github.io/mind-circuit/)

Six interactive experiments in classical artificial intelligence. Explore how algorithms predict, reason, learn and plan. Runs entirely in your browser, with English, Russian and Latvian interfaces.

[![MIND CIRCUIT experiment catalog](assets/home.webp)](https://ruslanty.github.io/mind-circuit/)

## Experiments

| Experiment | Method | Challenge |
|---|---|---|
| [Predict Me](https://ruslanty.github.io/mind-circuit/predict-me/) | Frequencies, Markov chains, adaptive ensemble | Stay unpredictable as the machine learns your choices |
| [Deduction](https://ruslanty.github.io/mind-circuit/deduction/) | Constraint satisfaction, information gain per cost | Identify the culprit before the assistant |
| [Hunter](https://ruslanty.github.io/mind-circuit/hunter/) | Tabular Q-learning | Collect energy and reach the exit |
| [Classifier](https://ruslanty.github.io/mind-circuit/classifier/) | K-nearest neighbors | Draw an object, inspect neighbors and teach corrections |
| [Five](https://ruslanty.github.io/mind-circuit/five/) | Regret Matching+ | Play rock, paper, scissors, lizard, Spock |
| [Tactics](https://ruslanty.github.io/mind-circuit/tactics/) | Minimax, alpha-beta pruning | Play 6×6 Reversi and inspect the search tree |

## Inside the experiments

| [Classifier](https://ruslanty.github.io/mind-circuit/classifier/) | [Tactics](https://ruslanty.github.io/mind-circuit/tactics/) |
| :---: | :---: |
| ![Drawing recognition and nearest-neighbor examples](assets/classifier.webp) | ![Reversi board and Minimax decision analysis](assets/tactics.webp) |

## Run locally

From the project directory, run `python3 -m http.server 8000` and visit [localhost:8000](http://localhost:8000/). No build or package installation is required. Learning data is saved in the browser for experiments that support it.

## Tests

Run `node --test tests/algorithms.test.cjs` with Node.js 18 or newer.

## Dataset

Classifier includes 3,500 training drawings and 300 held-out drawings from ten Google Quick, Draw! categories. The dataset is included; no download is needed to play. To regenerate the sample, run `python3 tools/prepare.py`. See [DATASET.md](DATASET.md) for attribution and processing details.

## Hosting

Serve the project root as a static site, including under a GitHub Pages repository subpath.

## License

Code: [MIT](LICENSE). Quick, Draw! sample: [CC BY 4.0](DATASET.md).

Five is based on [Rock Paper Scissors Lizard Spock](https://www.samkass.com/theories/RPSSL.html), created by Sam Kass and Karen Bryla.
