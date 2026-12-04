---
name: lesson
description: Write one visual HTML lesson that explains one technical concept.
disable-model-invocation: true
argument-hint: "<concept> [link, file or pasted material]"
---

A **lesson** is one self-contained HTML file that teaches one concept, starting from the problem that forces the concept to exist and ending in how it works inside. The reader can explain the concept afterwards, and defend it in a technical discussion.

## Steps

1. **Scope.** Name the one concept. If the request holds several (e.g. "all of OAuth"), propose a numbered series of lessons, ask which one to write, and wait for the answer. Done when one concept is chosen.

2. **Research.** Read the material the user passed, then find 3–6 **primary sources** (official docs, the creator's own post), at least one of them showing the internals: the spec, the paper or the source code. Never trust parametric knowledge: every claim in the lesson traces to a source you read this session.

   Then collect the questions interviewers ask most about the concept: open several interview lists and keep the ones that repeat across them. Those pages supply the questions; the primary sources supply the answers.

   Done when you hold the sources, the one concrete example the lesson will run on, and 6–10 questions, each with a source that answers it.

3. **Write** `lessons/<slug>/lesson.html` at the repository root, in the language of the request (or `--lang`), styled by [`STYLE.md`](STYLE.md). `lessons/` holds drafts and is git-ignored; `publish-lesson` turns a draft into the site's `content/lessons/`.

   Open with the **map**: one diagram, right under the title, showing the world the concept lives in (a system, a process, a team) with the concept highlighted as the piece it adds. 4–7 elements, labels only, readable at a glance. The map orients; the ladder explains.

   Then climb the **ladder**, one rung per section:
   1. a real, simple scenario;
   2. what breaks, shown on the concrete example (names, values, what happens at each step);
   3. why it breaks;
   4. only now, the technical name;
   5. how it is solved, saying which part of the problem each fix removes.

   Each rung gets a diagram when a picture shows it better than prose. Keep the ladder short: what only a builder needs goes in the deep dive.

   The **deep dive** is one section after the ladder, written for someone who will build or operate this. It continues the same example, with one subheading per topic:
   - **Mechanism**: the state kept, the algorithm or message sequence step by step, and the code that implements it.
   - **Failure**: what happens under concurrency, crashes, retries and timeouts; which guarantees hold and which don't.
   - **Cost**: latency, memory, throughput or money, worked out in numbers on the example.
   - **Alternatives**: a table of the real competitors, with the condition that makes each one the right pick.
   - **Tools**: a table of the most used technologies that implement the concept, grouped by role, saying what each one does. Base “most used” on numbers you checked (surveys, downloads, mentions) and show them.
   - **Production**: the parameters to set, what to monitor, and the mistakes reported by people who run it.

   Drop a topic only when the concept has nothing to say about it. Run every snippet that can run before it goes in, and label the rest as pseudocode.

   Then add:
   - **FAQ**: the interview questions from step 2, most repeated first. The first sentence answers the question; after it come the reason, the exception or the example, and a link to the source. When the answer is "it depends", name what it depends on and say what to choose in each case.
   - **Terms**: every technical term the lesson used, a one-line definition each (what it IS), with `Avoid:` (in the lesson's language) for weaker synonyms.
   - **Check**: 4–6 questions that make the reader apply the concept to a new case, at least two of them on the deep dive, answer hidden behind a click.
   - **Sources**: the primary sources, one marked as the next thing to read or watch.

   Done when every deep dive topic is written or dropped for a reason, and every claim, number and FAQ answer traces to a source, a calculation shown in the lesson, or code you ran.

4. **Show** the lesson: open it in the session's browser when there is one (the built-in browser locally), otherwise give the user the file path. Done when the reader has it on screen or has its path.
