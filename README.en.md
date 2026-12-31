<p align="center"><a href="https://hinastique07.github.io/thau-quiz/"><img src="docs/en/bia.webp" alt="Thấu. No more black boxes." width="100%"></a></p>

<p align="center"><b>A revision game for computer science students.</b><br>Name the 3D parts, then do the work of a CPU, a router and an algorithm by hand.</p>

<p align="center"><a href="https://hinastique07.github.io/thau-quiz/"><img src="docs/en/nut.webp" alt="Play now" width="190"></a></p>

<p align="center"><a href="README.md">Tiếng Việt</a>, English</p>

<br>

<p align="center"><img src="docs/en/choi-thu.webp" alt="Gameplay: typing the name of the glowing RAM, choosing a packet's route, flicking numbers around a pivot, dragging names onto logic gate symbols, pressing Stop when a switch forwards wrongly" width="100%"></p>

## Learn it by doing it

Things you can see in real life, such as RAM or a router, appear as 3D models: a part lights up and you type its name. For abstract ideas you do the machine's work yourself, in four ways.

<p align="center">
  <img src="docs/en/bam.webp" alt="Tap each step: choose the routers a packet visits" width="49%">
  <img src="docs/en/gat.webp" alt="Flick to a side: smaller than the pivot goes left, larger goes right" width="49%">
  <img src="docs/en/keo.webp" alt="Drag into place: put AND, NOR, NAND and XOR on their logic gate symbols" width="49%">
  <img src="docs/en/bat-loi.webp" alt="Catch the mistake: the switch sends a frame to everyone" width="49%">
</p>

There are **156 kinds of challenge**, most with random data, so a replay still feels new. Get one wrong and the explanation appears at once.

## Three subjects so far

<p align="center">
  <img src="docs/en/he-thong.webp" alt="Computer systems" width="32%">
  <img src="docs/en/dsa.webp" alt="Data structures and algorithms" width="32%">
  <img src="docs/en/mang.webp" alt="Computer networking" width="32%">
</p>

From a single bit to a CPU running LEGv8 instructions, and its cache. From linked lists to red-black trees and Dijkstra. From the cable to DNS, TCP and subnetting. Thấu is Vietnamese for “to see through”, and the whole game works in Vietnamese and English.

## Revise at your own pace

There is no clock. Play a whole subject or a single chapter, and stop whenever you like. Correct answers are saved, missed ones can be retried at once or come back next round, and the results page shows which chapters need work.

To study first, open the [library](https://hinastique07.github.io/thau-quiz/#library): 376 parts in 23 chapters. Every chapter opens with an overview and a quick-reference table. Every part has a picture, how it works step by step, a worked example, key points and a common mix-up. Then press Practice this part to try it. Search by name or by content. Switch to EN in the top corner.

The content was checked against public material: [EECS 370](https://eecs370.github.io/) (Michigan), [CS 61C](https://notes.cs61c.org/) (Berkeley), [Algorithms](https://algs4.cs.princeton.edu/home/) (Princeton), [6.006](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/) (MIT), the [NIST algorithm dictionary](https://xlinux.nist.gov/dads/), [Computer Networks: A Systems Approach](https://book.systemsapproach.org/) and the [RFC standards](https://www.rfc-editor.org/).

## Under the hood

**Every picture is drawn in code.** The 3D models are built with [Three.js](https://threejs.org) and use no model files. The X-ray look is a custom shader. Abstract ideas are drawn in SVG.

**Every answer is worked out a second way.** `node --test` generates over 60,000 questions and solves each one again with a different algorithm to compare.

**Everyone can play.** The whole game works from the keyboard, respects reduced motion, and stays playable in all three subjects without 3D. Progress never leaves your browser.

Plain HTML, CSS and JavaScript, with no framework and no build step:

```text
index.html      interface, 3D models, question library
js/lab.js       shared engine for the hands-on questions
js/sys.js       50 kinds for computer systems
js/dsa.js       51 kinds for data structures and algorithms
js/net.js       55 kinds for computer networking
js/notes.js     key points and mix-ups for the library's 376 parts
js/lessons.js   lessons: how it works, examples, overviews of the 23 chapters
test/           recomputes the answers for all three
```

**Run it locally:** download the repository and double-click `index.html`. You only need a connection to load Three.js and the fonts.

<details>
<summary>Add or edit questions</summary>

<br>

To add a kind of challenge, write a function in `TAP`, `FLICK`, `WATCH` or `WIRE` in that subject's file under `js`, then add its second solution under `test`.

To edit a name or an explanation, find `const BANK` in `index.html`. Each part is written in this order:

```js
["pc", "ram", "RAM", "Lời giải thích tiếng Việt.",
  "RAM", "The English note."],
// model, part, Vietnamese name and note, English name and note
```

Its key points and common mix-up are in `js/notes.js`, on the `"pc:ram"` line. How it works and the example are in `js/lessons.js`, on the same line. Then run `node --test`, which reports anything missing.

</details>

## Next

A timed 1v1 mode: two players see the same question, and the first correct answer scores.

<br>

<p align="center"><sub>Textbooks sometimes use slightly different names. When yours differs, go with your class.</sub></p>
