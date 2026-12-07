# React FastAPI Architecture Planning

## Summary
### Flow Summary
Layer 3 answers drafted: React frontend with FastAPI backend, real (not mocked) scanner services, modular build, and ID-based checkpoints for retries, deduplication and refresh recovery. Semgrep/Trivy input fields need research.

### Tech Stack and Components
- TypeScript was picked because AI tools generate it well, but may be replaced later if it hits scalability roadblocks.
- React stays because most team members know it, which helps explain the UI design.
- Component responsibilities drafted:
    - UI: React dashboard; API: FastAPI (auth, request logic)
    - Job worker and AI adapter: the LLM remediation agent working under the hood
    - Scanner adapters: Semgrep and Trivy; validation runner: isolated sandbox
- Python and SQL for backend work; patches generated in whatever language the user's project uses.
- Repository docs, coding standards and deployment constraints are treated as context given to the agent; user can supply a recommended stack.

### Development Approach
- Monolith would be faster to build but hard to scale, so work is split into modules from the start.
- Members build parts in parallel branches (e.g. scanner integration, backend) on a baseline; working branches get merged into main.

### Job Recovery, Progress and Deduplication
- Remediation must continue independently of the browser; frontend retrieves current status from the backend after refresh.
- Durvankur Chavan proposed tracking each patch with a unique ID and per-step checkpoints, so a failed step retries with its context instead of restarting.
- Same checkpoint approach covers worker crashes after branch creation and duplicate submissions or PRs.
- For long jobs, status is stored in the database with a timer that rechecks and restarts looped tasks; industry standards as fallback.
- Repeated scans: tag already-addressed findings; Durvankur Chavan would add a Temporal layer to track agent changes if it adds no engineering overhead.
- Cross-session memory: attach compressed project metadata/checkpoints as LLM context instead of full logs, which use too much storage.
- Showing checkpoints in the UI is open: Durvankur Chavan and Divyansh Srivastava want it visible to developers; Speaker 1 sees it as LLM-only context and an optional dashboard extra.

### Scanner Inputs and Data Model
- Semgrep output seems to include file name, line number, issue message and IDs in JSON; required agent input fields are still unclear and marked for later.
- Trivy dependency finding fields (package, version, advisory, fix) also marked for deeper research.
- Proposed data model: a project object (e.g. VeraPatch) holding context, referenced by all findings, attempts and PRs.
- Findings, candidate diffs, check results and PRs to be linked to the source revision via a shared ID, following industry practice.

### Services, Access and Storage
- Scanner reports arrive through the API; malformed submissions rejected via JSON field validation or standards like OWASP Top 10, details deferred.
- PostgreSQL suggested for finding status, diffs, check outputs and audit events.
- GitHub is the initial repository provider; notify the user if the AI service is unavailable, with a backup demo video if services fail.
- Permissions limited to the user's own repo privileges (standard GitHub read/write); kernel-level access was rejected.
- Tool works on a local copy on the developer's machine and pushes patches to GitHub, not editing in the cloud; IDE plugin idea deferred.
- Isolation via credential checks and project IDs per local session; Divyansh Srivastava suggested Redis or Kafka for requests, saving to the database only when needed.

### Remediation Workflow and Demo
- Draft job states: collect context, generate patch, apply patch, test (pass/fail branch), PR preparation, human review (approve, reject, change request).
- Demo on 9 December will be staged and scripted; the question is read as what changes after the demo for real-world use.
- Layer 3 considered done; two layers remain.

### Next Steps
- (Durvankur Chavan) Research what Semgrep output actually provides and share it in the group

### Decisions Made
- React frontend and FastAPI backend for now
- Demo uses real scanner and integration services, not mocks

## Transcript
[00:00] Speaker 1: Let's start.
[00:02] Durvankur Chavan:  Is the background noise from my side?
[00:06] Speaker 1:  From your side.
[00:07] Durvankur Chavan:  Yeah.
[00:08] Speaker 1:  You're asking or what?
[00:09] Durvankur Chavan:  Uh, yeah.
[00:10] Speaker 1:  Uh, no, there's nothing.
[00:12] Durvankur Chavan:  Uh, okay.
[00:13] Speaker 1:  Yeah.
[00:15] Durvankur Chavan:  Just a second. Okay, I've, uh, started the note. I'll share my screen and we should begin.
[00:33] Durvankur Chavan:  Okay, can you all see?
[00:36] Speaker 1:  Yeah, it's visible.
[00:38] Durvankur Chavan:  Just a second.
[00:42] Durvankur Chavan:  Okay.
[00:44] Speaker 1:  Yeah, there's a bit of a disturbance at your side.
[00:46] Durvankur Chavan:  Yeah, there's water.
[00:47] Speaker 1:  Variable, variable.
[00:49] Durvankur Chavan:  Okay, okay, okay. Uh, layer 3, architecture, data, and integrations. Uh, how should the product companies share trustworthy data and coordinate work?
[01:01] Durvankur Chavan:  Block A: existing code and component boundaries. Question 3.1: The inspected frontend uses React, TypeScript, and a mocked— mocked-based service.
[01:14] Durvankur Chavan:  Which part should the first real build refuse or replace? Okay.
[01:24] Durvankur Chavan:  Uh, do you guys have anything to answer this question? I haven't reviewed the questions.
[01:29] Speaker 1:  Yeah, yeah, yeah.
[01:29] Durvankur Chavan:  Go ahead.
[01:30] Speaker 1:  Yeah, so actually the— it is saying about whatever technology we are using, are we going, uh, in hand with that technology forward? So actually, uh, looking at the scaling part and stuff, React is something we can be using because, um, it gives us upper hand over, uh, rest of the technology. But Type— TypeScript or something is, uh, we are a bit curious that we should, uh, change into something different.
[01:54] Speaker 1:  Uh, so, uh, this is a part which we will actually tackle in the first prototyping step. So according to whatever is required right now, the tech stack should be around React and also around the Python backend, FastAPI stuff.
[02:10] Speaker 1:  Uh, that should be, uh, replaced that ways. And we shouldn't be, uh, like, replacing the React thing because that will, uh, really help in our UI design and all.
[02:21] Speaker 1:  Because, uh, most of our members rarely know what is React and how it works. So explaining that with the perspective of React will help a bit more rather than using anything else like Bungius or something for, uh, frontend like that ways.
[02:37] Speaker 1:  And this is a question around that, like, in proper scaling or something, what you will change. Yeah, definitely.
[02:44] Speaker 1:  We have a scope of changing every and anything. But we'll go with React forward, and we'll change TypeScript as per requirement.
[02:51] Speaker 1:  TypeScript we have taken just because the AI is very well trained over the TypeScript, so it gives better response over TypeScript. But, uh, as per scalability, we'll, uh, get into some roadblocks and stuff.
[03:03] Speaker 1:  So we'll change it according to our requirements.
[03:07] Durvankur Chavan:  Okay. Also, mock-based services. Uh, I guess it is asking about external services.
[03:13] Durvankur Chavan:  So they should be real services even in our demo, right?
[03:19] Speaker 1:  Yeah, they should be real services. We are actually calling them and using them for our, uh, whatever the scanning part is and overall whatever the, uh, integrations of, uh, these services we are using.
[03:30] Durvankur Chavan:  Yeah.
[03:32] Speaker 1:  Anything else to add?
[03:36] Speaker 1:  Let's move forward.
[03:38] Durvankur Chavan:  Okay. Question 3.2: What existing repository documentation and deployment constraints should a coding agent inspect before a stack— before choosing a stack? Okay.
[03:54] Speaker 1:  Hmm. So this is the Trivi, uh, part, I think. It is like, uh, checking dependencies and all, then the documentation with the— all the protocols around the company and stuff.
[04:06] Speaker 1:  So this is the part, uh, around Trivi which we are, uh, seeing in this question.
[04:13] Durvankur Chavan:  Yeah.
[04:17] Speaker 1:  Yeah, this is also the part of the context-giving part. What should be the, uh, deployment constraints and, uh, whatever the constraint around the company is, like, uh, whatever the coding standards and whatever the prefer— preferable, uh, standards or protocols of the company-specific thing. And, uh, I don't know, repository and stuff.
[04:36] Speaker 1:  So this is also the context-giving part, I think.
[04:38] Durvankur Chavan:  I guess whatever user wants, we could, uh, give it as the, uh, recommended stack for that particular, uh, instance. Yeah.
[04:51] Speaker 1:  Yeah, that is it.
[04:54] Durvankur Chavan:  Okay. Question 3.3: What responsibilities belong in the UI API: job worker, AI adapter, scanner adapters, and validation runner? What responsibilities
[05:09] HARSH BODKHE: ? So UI has a dashboard, like, uh, API backend, like authentication request logic, request logic, and all. For job worker, remediation orchestration, integration of LLM.
[05:23] Speaker 1:  Hmm.
[05:25] Durvankur Chavan:  AI adapter.
[05:26] Speaker 1: Are yaar, kay aawaj aahe yatra.
[05:27] HARSH BODKHE:  Context, context, uh, context analysis. Scanner adapters we have already seen gray and Trivi.
[05:38] Speaker 1: Mummy, tuzh pan band kar. Addressing question. Whatever technology or tech stack we are using, I guess.
[05:42] Durvankur Chavan:  Hmm.
[05:43] Speaker 1:  Just we have to address that what we are using for what thing.
[05:46] Durvankur Chavan:  Uh, just to record in our type layer.
[05:48] Speaker 1:  Hmm.
[05:48] Durvankur Chavan:  Might be being used.
[05:50] Speaker 1:  Hmm.
[05:51] Durvankur Chavan:  I guess, uh, for API, I guess we would be using FastAPI, right?
[05:57] Speaker 1:  Hmm, yes. For now.
[05:59] Durvankur Chavan:  Yeah.
[05:59] Speaker 1:  Hmm.
[06:01] Durvankur Chavan:  I think, yeah, for scanners we are using, uh, Trivi and validation runner maybe, uh, maybe isolated, uh, sandbox type of thing.
[06:14] Speaker 1:  Sandbox, yep.
[06:15] Durvankur Chavan:  So we added a patch, generated patch. And I don't know about job worker and, I guess, UI we discussed, uh, React would be.
[06:23] Speaker 1:  Uh, actually job worker will be the hidden worker agent we are using, I guess. The, uh, the wo.
[06:28] Durvankur Chavan:  Ah, okay, okay.
[06:29] Speaker 1:  Agent doing the work under the hood. That is the job worker.
[06:32] Durvankur Chavan:  LLM remediation.
[06:34] Speaker 1:  Yeah.
[06:34] Durvankur Chavan:  Also, the AI adapter would be around that only, then.
[06:38] Speaker 1:  Yeah, around that only, yes.
[06:40] Durvankur Chavan:  Okay, okay. Works. Only we want some rough answers, we could always refine those.
[06:46] Durvankur Chavan:  Okay.
[06:46] Speaker 1:  Hmm.
[06:47] Durvankur Chavan:  Question 3.4: Which parts can run together in the demo without making LETA isolation and scaling difficult? The question is a bit arbitrary, but, uh, we would, I guess, uh, for the entire project we could use the modular-only type of, uh, thing. Uh, uh, but, uh, but I think it would be, uh, hard for scaling later on.
[07:12] Durvankur Chavan:  So I think, uh, maybe we could build a demo.
[07:17] Speaker 1:  Yeah, actually for development we can go with the monolithic architecture because that will, uh, help us in, uh, developing the whole thing faster. But, uh, thinking of the scaling part, uh, that will be a quite difficult task because we have not modulated the whole thing and, uh, we have to, uh, uh, make changes in each and every file. So, uh, from starting only, modulating the whole thing means, uh, dividing the whole thing in modules will always help.
[07:41] Speaker 1:  We can actually do one thing that divides, uh, some parts, like, uh, the semgrip and Trivi means the scanner integration will be done by one member, then the, uh, backend thing will be done by another member. So, like, a baseline code will be, uh, given.
[07:54] Speaker 1:  Then, uh, when we'll, uh, merge the whole thing and whatever will be the functional thing, we'll just, uh, uh, put that thing at the main, um, the main branch. And, uh, then, uh, rest we'll add the, uh, components as they start working.
[08:09] Speaker 1:  So we'll take pulls and then make working. Then whoever's branch is ahead and, uh, the all things are working, all things are functioning good, then we'll merge the, the, those things and then we'll, uh, add to the main.
[08:20] Speaker 1:  So that will be helpful and also the, uh, all the work will be parallelized. So that will work in pa-parallel modules will be made.
[08:30] Speaker 1:  Yeah.
[08:31] Durvankur Chavan:  Okay. Yeah. Okay, it works.
[08:36] Durvankur Chavan:  Uh, how do you have?
[08:39] Speaker 1:  No.
[08:39] Durvankur Chavan:  Okay, move forward. Question 3.5: What should happen if the browser refreshes while a remediation job is running? Okay.
[08:49] Speaker 1:  Remediation must continue, like, uh, independently of the browser. No, like, it is around, uh, how the LLM or how our software actually messes when we refresh the whole thing. Because it is continuously giving answers and the JSON translation and, uh, transfer is happening.
[09:08] Speaker 1:  And while this transfer actually interrupts, so what is the, uh, problem we'll be facing and how our product actually, uh, figures it out and continues, uh, from that exact part. So there might be some industrial solutions, uh, available around.
[09:22] Durvankur Chavan:  Yeah.
[09:22] Speaker 1:  Uh, yeah, there will, uh, will be solutions available. So we shouldn't be, uh, much more researching in this part when you can highlight this thing. Because this is a, a really important, uh, part.
[09:33] Speaker 1:  Because obviously, uh, uh, there might be some network issues or anything. Any use, uh, service might go off or something.
[09:39] Speaker 1:  So how can we, uh, overcome that if the, the question is around this thing? And, uh, there might be few solutions.
[09:47] Speaker 1:  Obviously, this is a very stated problem around and very, uh, general thing which, uh, developers think.
[09:53] Durvankur Chavan:  Uh, this is like a common issue in most of the applications. And, uh, we discussed, uh, in one of my projects, uh, what we do is, uh, the patch actually has.
[10:08] Speaker 1:  Okay.
[10:08] Durvankur Chavan:  Patch actually ha-has an ID. So, uh, we were gonna receive, uh, AI alerts. Not AI alerts, network alerts.
[10:16] Durvankur Chavan:  So we were gonna give it a patch. And that unique ID is tracked to, uh, until the very end.
[10:23] Durvankur Chavan:  So each process on that ID is marked somewhere. So even if one step failed, it could just look where the progress was stopped and it could retry.
[10:32] Durvankur Chavan:  So I think similar thing can be achieved here. If one of the steps failed, we could, uh, go back, uh, go back and remember which step was failed and gather the context and retry that step again and move forward.
[10:46] Durvankur Chavan:  So I think that would be sufficient here also.
[10:48] Speaker 1:  Yeah, it is really a clear solution.
[10:51] Durvankur Chavan:  Yeah.
[10:51] Speaker 1:  In short, the frontend can retrieve, like, the current status after refresh.
[10:56] Durvankur Chavan:  Uh, not even.
[10:57] Speaker 1:  From the backend.
[10:57] Durvankur Chavan:  Yeah, obviously frontend would, uh, show the, uh, processes.
[11:02] Speaker 1:  Yes.
[11:02] Durvankur Chavan:  What happening.
[11:03] Speaker 1:  Frontend can retrieve data from the backend, not what's the status after refresh.
[11:07] Durvankur Chavan:  Uh, yeah. Okay. Okay.
[11:11] Speaker 1:  Yeah, next question then.
[11:13] Durvankur Chavan:  Block B: Scanner inputs and data model. Question 3.6: What information is essential for accepting a semgrip code finding, including its repository, revision rule file, and location? Uh, I guess, uh, what information is essential for accepting a semgrip code finding?
[11:33] Durvankur Chavan:  I mean, do you have anything idea about semgrip, what it returns, or we use the MCP of that thing?
[11:42] Speaker 1:  I have tried once yesterday.
[11:44] Durvankur Chavan:  Okay.
[11:45] Speaker 1:  It's, it's a little screwed.
[11:47] Durvankur Chavan:  Okay, I'll search what does semgrip actually provide.
[11:51] Speaker 1:  Uh, it's.
[11:52] Durvankur Chavan:  Uh, so you show the file, file name.
[11:54] Speaker 1:  It's in.
[11:54] Durvankur Chavan:  Show the error, uh, line number.
[11:58] Speaker 1:  Hmm.
[12:00] Durvankur Chavan:  And also it describes, uh, what was the issue. In simple words.
[12:05] Speaker 1:  Okay, I guess it provides a JSON file with some, uh, uh.
[12:10] Durvankur Chavan:  Object notations. Yeah, like, uh, SHA or ID. I guess it also gives a message.
[12:18] Durvankur Chavan:  Let me, uh, share it in the group
[12:20] Speaker 1: . Uh. They're asking actually what is the essential, uh, thing which we are accepting.
[12:24] Speaker 1:  So this is something we have to deep dive into the semgrip.
[12:28] Durvankur Chavan:  Yeah.
[12:28] Speaker 1:  Actually, deep dive also. Just understanding what is our required, uh, fields to be necessarily, uh, given input to the agent to make the patch. So that is another thing to work.
[12:38] Speaker 1:  Even we are not going to, uh, think of it a lot. We are just giving prompts and then it will happen accordingly.
[12:45] Durvankur Chavan:  Hmm.
[12:46] Speaker 1:  Uh, the, the agent, whatever LLM we are using for it, uh, it will figure out itself only and then process the whole thing and give our, uh, desired output.
[12:55] Durvankur Chavan:  Yeah.
[12:56] Speaker 1:  Hmm. If any difficulty in this part, so we can come to it. Or something to just, uh, mark as, uh, even this thing has to be clear so we can come back to this questionnaire or whatever the PDF is.
[13:07] Speaker 1:  So we'll figure it out again. Rather than agree to look for it right now.
[13:12] Durvankur Chavan:  Yeah, I'll mark it.
[13:13] Speaker 1:  Yeah, mark it. Important. Yeah.
[13:15] Durvankur Chavan:  Yeah. Okay. Question 3.7: What additional files does the Trivi dependency finding need, such as package, uh, install version, advisory, and any known fix?
[13:29] Durvankur Chavan:  Trivi dependency. Uh, okay, I think, uh, Trivi would also be considered in the above category only.
[13:39] Durvankur Chavan:  So I'll mark it as well. But do you guys have anything to add to this question?
[13:46] Speaker 1:  No.
[13:47] Durvankur Chavan:  Okay. What additional file does the Trivi dependency finding need?
[13:54] Speaker 1:  Hmm.
[13:56] Durvankur Chavan:  I think we could always provide it with more additional context, uh, also our comments, uh, if we need some specific changes. Uh, yeah, I think, uh, we could also, uh, deep dive into this and check what actually is, uh, it is asking. So yeah.
[14:17] Durvankur Chavan:  Moving forward. Question 3.8: How should we identify the same findings across repeated scans while when file lines or packages version change?
[14:32] Durvankur Chavan:  How should we identify the same finding across repeated scans when the file lines or package versions change?
[14:39] Speaker 1:  Uh, we can tag it. Uh, that could be one of the solutions. We can tag it and accordingly, if the LLM sees the same thing or the same instruction, uh, doing the same task.
[14:49] Speaker 1:  So, uh, we can just, uh, go on that, okay, this was already, uh, uh, found by our, uh, this thing LLM and, uh, it, it is targeted. So if we are changing the versions, definitely the syntax and all changes.
[15:02] Speaker 1:  But, uh, we have addressed it. So we can, uh, go on with it, like, okay, targeted is true.
[15:08] Speaker 1:  So this finding is already found, like that something.
[15:12] Durvankur Chavan:  Yeah. Uh, if it does not make an our project complex, I would like to add a temporal, temporal layer. Uh, so, so what temporal does is it clea, uh, keeps, uh, track of changes, whatever the agent does.
[15:29] Durvankur Chavan:  So even if next agent comes and tries to do it again, it knows what the previous agent has done. So if it is not adding any engineering overhead, we could go with that for this type of problems.
[15:41] Durvankur Chavan:  For repeated scan problems.
[15:43] Speaker 1:  Uh, this looks like a standard solution.
[15:45] Durvankur Chavan:  Yeah.
[15:49] Durvankur Chavan:  Okay.
[15:50] Speaker 1:  Yeah, go to the next.
[15:52] Durvankur Chavan:  Okay. Question 3.9: Which data record should represent a project finding, remediation attempt, validation run, and PR?
[16:03] Speaker 1:  Hmm.
[16:05] Durvankur Chavan:  Which data record should represent a project finding?
[16:10] Speaker 1:  Uh, uh, if we are talking about.
[16:14] Durvankur Chavan:  Number of scans.
[16:15] HARSH BODKHE:  Number of findings. Number of, like, uh, scan, uh, number of findings, uh, remediation attempts.
[16:25] Durvankur Chavan:  Hmm.
[16:26] Speaker 1:  Or the AI patch or candidate, uh, proposed patch. Uh.
[16:30] Durvankur Chavan:  Okay.
[16:31] Speaker 1:  Number of. Uh, this is actually the metadata. Uh, this is actually talking about the metadata attached with the finding, that whatever the project context is.
[16:37] Speaker 1:  And we can actually, uh, keep a track of it. It is about the track.
[16:41] Speaker 1:  And we are, we'll, uh, what we can do is we can direct it to that project. Direct means, uh, that will, uh, give a reference of that project.
[16:48] Speaker 1:  That, okay, this is this project. These are the number of, and then will be a metadata.
[16:52] Speaker 1:  So consider a project named Vera Patch. So there is a Vera Patch object being formed in the, uh, heap memory.
[16:58] Speaker 1:  Then afterwards, whatever the findings and all will be there. So that will be, uh, what we say, virtually, uh, be, uh, what we say, addressing or referencing the Vera Patch project.
[17:08] Speaker 1:  So that will be easy for, uh, keep the record that, okay, this is the project and this is the, uh, title of the project. This is what the project does.
[17:16] Speaker 1:  This is what the protocol, uh, uh, around of the company and all stuff like that. That can be overwhelming, but, uh, this is one of the solution I can think right now.
[17:28] Speaker 1:  Yeah.
[17:31] Durvankur Chavan:  Okay.
[17:33] Speaker 1:  Make something common that.
[17:34] Durvankur Chavan:  However.
[17:35] Speaker 1:  Could be addressed, uh, by, uh, every, uh, thing, every finding. So, uh, referencing that thing in the heap. That might help.
[17:46] Durvankur Chavan:  Okay. Okay, I guess we could move with this question. Question 3.10: Uh, how should a finding, finding, candidate diff, check results, and PR be tied to the exact source revision they describe?
[18:02] Durvankur Chavan:  Uh, yeah, I think we mentioned this previously. Yeah, Devanshi, you are audible.
[18:07] Durvankur Chavan:  I think we mentioned this previously. We could always, uh, create an ID which the everything would be linked to so it does not get repeated again and again.
[18:16] Durvankur Chavan:  So I think that would be good here.
[18:18] Speaker 1:  Yeah, we can go with the standardized practices in the industry. Because this is a well-known, uh, problem.
[18:24] Durvankur Chavan:  Yeah.
[18:25] Speaker 1:  Anyone can give me a snap of what's going on?
[18:28] Durvankur Chavan:  Uh, we were discussing layer three.
[18:32] Speaker 1:  Layer three. What's in layer three?
[18:35] Durvankur Chavan:  Architecture, data, and integrations. Uh, pretty much we have followed what, uh, industry standards. Uh, I think you would be, uh, you would know if you could, uh, check the transcribe after the meet.
[18:51] Durvankur Chavan:  Uh, it's not very much. You just have to, uh.
[18:54] Speaker 1:  So what technologies are we using for now?
[18:58] Durvankur Chavan:  Okay, React for frontend.
[19:00] Speaker 1:  Mm-hmm.
[19:02] Durvankur Chavan:  Also, uh, work would be in Python as we first stated in the layer one, I guess. Uh, Python and SQL. Also.
[19:13] Speaker 1:  Hmm.
[19:13] Durvankur Chavan:  Uh, what our user would be, uh, asking for the language.
[19:19] Speaker 1:  Hmm.
[19:20] Durvankur Chavan:  We would use that for, uh, producing the patch. Also, uh, this responsibilities, the UI API job worker adapter.
[19:30] Speaker 1:  Hmm.
[19:30] Durvankur Chavan:  We stated the API we will be using is FastAPI.
[19:36] Speaker 1:  FastAPI.
[19:36] Durvankur Chavan:  Uh, yeah.
[19:38] Speaker 1:  Okay.
[19:39] Durvankur Chavan:  Uh, Re UI would be in React. Uh, job workers and AI adapters would be the, uh, LLMs we would be using. Scanners and adapters would be scan semgrip and that.
[19:49] Durvankur Chavan:  Uh, and validation runner would be an isolated sandbox type of thing. Uh.
[19:54] Speaker 1:  Yeah.
[19:56] Durvankur Chavan:  Yeah. Apart from that, uh, simple questions about how should the browser handle when, uh, a research fails and all that we have tackled here. Browser refreshes when a remediation job is running.
[20:10] Speaker 1:  Hmm.
[20:11] Durvankur Chavan:  Uh, yeah. And some questions.
[20:14] Speaker 1:  So in short, we are using React for frontend and FastAPI for backend. And.
[20:19] Durvankur Chavan:  Uh, yeah.
[20:21] Speaker 1:  Okay.
[20:25] Speaker 1:  Is SQL enough for the project? Like, uh, we should.
[20:30] Durvankur Chavan:  Uh, we have not solidified the scope yet. We can always change things. I guess we were just, uh, going through the layers, asking, uh, answering the questions as we, uh, see fit.
[20:42] Durvankur Chavan:  I think we could always change that if, uh, anything further changes down the road.
[20:46] Speaker 1:  Hmm. And how we are going to train the model, anything about that?
[20:51] Durvankur Chavan:  Uh, not yet.
[20:52] Speaker 1:  Or we should personalize, personalize it?
[20:54] Durvankur Chavan:  Uh, not yet.
[20:55] Speaker 1:  Actually, we have not that, uh, not tackled that yet. Uh, we'll see in the different blocks from here.
[21:00] Durvankur Chavan:  Okay. Uh, block C, services, access, and storage. Uh, question 3.11: How would a scanner report each Vera Patch?
[21:10] Durvankur Chavan:  Uh, how would a scanner report each Vera Patch? And how will the system reject malformed or unauthorized submission?
[21:20] Speaker 1:  Hmm.
[21:20] Durvankur Chavan:  I think the scanner report would be.
[21:23] Speaker 1:  Uh, it could be.
[21:23] Durvankur Chavan:  Yeah, it could be just sent through an API backend.
[21:26] Speaker 1:  API, obviously.
[21:28] Durvankur Chavan:  Yeah.
[21:28] Speaker 1:  Uh, this is more over the false positive thing. If it is false and, uh, the, uh, AI, uh, it actually says that it is positive too. Even this is actually a problem which is addressed in the industry and we can use the industry standards for this.
[21:42] Speaker 1:  Uh, nothing too much brainstorm right now. Uh, if somebody has a solution or something, uh, we can go with that.
[21:48] Speaker 1:  Or else we can see or research the industry standard or anything.
[21:51] Durvankur Chavan:  Uh, I can, we can use any industry standard, like OAPS, TOPTEN, or anything rule like that. Uh, yeah. Or simple JSON verification also works.
[22:01] Durvankur Chavan:  Like, uh, the response should contain this, this, this, this. Uh, and if it contains anything more than that or less than that, it should be rejected and tried again.
[22:10] Durvankur Chavan:  So we could always do that also. Hmm.
[22:13] Speaker 1:  See, at this initial stage, uh, we shouldn't be, uh, much given time to this, these things because we are just, uh, uh, we, we can obviously research around it, but.
[22:22] Durvankur Chavan:  Yeah, we'll go around it in the later phases.
[22:25] Speaker 1:  Yeah, we can not.
[22:26] Durvankur Chavan:  We can not specifically define each and everything right now because we don't have a lot of knowledge here.
[22:29] Speaker 1:  No, we can, uh, research obviously because we will be cross-questioned around this. But, uh, not something we have to integrate very deliberately into our project right now.
[22:37] Durvankur Chavan:  Uh, I think for now we can just throw one, two words and that will be enough for the example.
[22:41] Speaker 1:  Yeah, we can just show the simulation of the how the thing is working and how scans are happening and just, uh, things around it.
[22:48] Durvankur Chavan:  Yeah.
[22:48] Speaker 1:  Yep.
[22:50] Durvankur Chavan:  Okay.
[22:51] Speaker 1:  So let's do it quickly. Yeah, some of this right.
[22:54] Durvankur Chavan:  Yeah. Yeah, okay, okay, okay. Question 3.12: Where will finding status, diffs, check outputs, and audit events be stored for the demo and later product?
[23:03] Durvankur Chavan:  I guess a simple PostgreSQL data structure would work, uh, wonders for this.
[23:08] Speaker 1:  Yeah, anything. Uh, we'll ask the LLM only what, uh, works well for us.
[23:12] Durvankur Chavan:  Yeah, yeah, yeah. Okay. Question 3.13: Which repository provider and AI model service are available and what should happen when either is unavailable?
[23:23] Durvankur Chavan:  I think it should show if the AI service is unavailable. Uh, and yeah, notify the user.
[23:31] Speaker 1:  For repository provider, we can initially go with GitHub also. Yeah, we can put some alternatives in the latest stages. For now, uh, we have to make sure that the, uh, services which we are using are actually available.
[23:43] Speaker 1:  And if not, we can, uh, come up with a backup video that, okay, for now it is not available and we are not able to figure out what is happening. Uh, that will be a, uh, blow up for us.
[23:53] Speaker 1:  But definitely we can show a video of how it works. So this will be a backup plan if services don't work.
[23:59] Speaker 1:  Yeah.
[24:01] Durvankur Chavan:  Okay. Question 3.14: What minimum permissions are needed to read code, uh, create a branch, and prepare a PR in an authorized repository? I think whatever the, uh, authorized.
[24:12] Speaker 1:  Kernel level permissions, I guess.
[24:14] Durvankur Chavan:  Why would you give kernel level permission to a repos our agent? I guess whatever user has the privilege level to access in the particular repository, I think that would be suffice, uh, sufficient enough. Uh, we don't need to, uh, go further than that.
[24:29] Speaker 1:  Uh, yeah, just the read and write permissions around whatever the GitHub is, uh, whatever the GitHub has given the standard permissions. Kernel level permission actually tackles with.
[24:37] Divyansh Srivastava:  Actually, actually, I have a question, uh, about this. So GitHub don't usually allowed any third-party tool to, um, change anything or read anything from the repo?
[24:50] Speaker 1:  No, actually we are changing in the folder. We are not changing in directly in the GitHub and stuff.
[24:54] Durvankur Chavan:  Yeah.
[24:54] Speaker 1:  We have it in our, uh, local storage also. So we are changing that. But, uh, for reading and, uh, other purposes, uh, we are just using it as, uh, using it from the GitHub.
[25:04] Speaker 1:  We are not, uh, making any change in the GitHub. We are changing in the local.
[25:08] Divyansh Srivastava:  Suppose, suppose if anyone have a project on GitHub, like if I, I have the project locally and you don't have and you are just copying it from the GitHub.
[25:16] Speaker 1:  Okay.
[25:16] Durvankur Chavan:  So what our tool is going to do? Like, is it going to copy everything or?
[25:21] Speaker 1:  Uh, first of all, take everything. We are patching. We are not, uh, making anything.
[25:25] Speaker 1:  We are not generating anything for it.
[25:26] Divyansh Srivastava:  Actually, mark this, mark this question because it's important in later phases how we are going to deal with that, I guess. If you are going to just.
[25:35] Speaker 1:  Yeah, it is okay. We can mark it. But the thing is, whenever you develop something, you first of all, what you do, you are not working on cloud.
[25:41] Speaker 1:  You are working and writing the code on your own laptop. If you're writing, suppose if you're writing, you are not writing on GitHub, right?
[25:47] Speaker 1:  You're taking it to your VS Code. You're taking into your anti-gravity and then start your development.
[25:52] Speaker 1:  So whenever it comes to his local device, then after, uh, we'll put on the solutions or whatever the patches are and then we'll work accordingly. Nobody actually does it, uh, directly on the cloud unless it is suggested or, uh, recommended.
[26:05] Speaker 1:  And we are not, uh, for this phase, we are not working on cloud. And definitely we won't be working on cloud because there will be permission issues, uh, for after that.
[26:13] Durvankur Chavan:  For sure.
[26:14] Speaker 1:  Yeah. We can't, uh, just directly go on with the source code and, uh, do stuff over there.
[26:21] Durvankur Chavan:  Yeah, our, uh, app would be local only. It would, uh, act upon our laptop only and it would be pushing to GitHub as a repository provider that it was asking.
[26:31] Speaker 1:  Everything will be under the developer. Uh, and intervention.
[26:35] Durvankur Chavan:  Yeah. It is like an extra hand to the developer, helping hand to the developer.
[26:40] Speaker 1:  Mm-hmm. Also, we can make it like a plugin to any.
[26:44] Durvankur Chavan:  In a GitHub.
[26:45] Speaker 1:  ID or platform.
[26:48] Durvankur Chavan:  Uh.
[26:49] Speaker 1:  That will be very GitHub specific if we do that.
[26:53] Durvankur Chavan:  Uh, we'll discuss it for on the later phases, I guess.
[26:56] Speaker 1:  And the cross platform thing, uh, when we, uh, do the plugin thing, the cross platform and the cross browser, everything will be, uh, literally a mess. So rather than, uh, doing that thing, we can just say that, okay, take it locally, then run it, and then whatever the things are, then we'll provide a patch. That will be very easy because every developer takes the code to the local, uh, whatever the local, uh, storage is.
[27:17] Durvankur Chavan:  Local storage.
[27:18] Speaker 1:  Rather than just, uh, making changes in the GitHub.
[27:21] Durvankur Chavan:  Mm-hmm, mm-hmm.
[27:22] Speaker 1:  Yeah.
[27:23] Durvankur Chavan:  Okay. Next question. Question 3.15: How will the service prevent one user or project from accessing another project findings, code, or results?
[27:32] Durvankur Chavan:  I mean, uh, it should be associated, uh, uh, it should always be, uh, under the user. So I think we could keep it, uh, we could always check the credentials before giving access to something so it does not, uh, get contacts from different users.
[27:52] Durvankur Chavan:  Or we can say every session is going to store locally. Yeah.
[27:58] Durvankur Chavan:  Yeah, that also works. Even if, uh, multiple projects are there in the local session, it should only, uh, be identified with the project ID or something like that.
[28:08] Durvankur Chavan:  So it does not get messed up.
[28:10] Divyansh Srivastava:  Uh, one thing I guess we can do rather storing data or, like, database for sure is required for our project. But, uh, rather than storing every details on the database, we can use Redis or Kafka. We can just, uh, uh, like, if the re if user pulls some request, we can load it on Redis, like a load balancer, and process the request.
[28:30] Divyansh Srivastava:  And if, uh, the user wants to store the session, then only we can go to the database or just, uh, terminate the session.
[28:38] Speaker 1:  Obviously, we are not going to store entire sessions on the database.
[28:42] Durvankur Chavan:  Yeah.
[28:42] Speaker 1:  We will just, uh, we will just.
[28:44] Durvankur Chavan:  We'll for sure using Redis for this project.
[28:46] Speaker 1:  Uh, yeah, we could.
[28:48] Durvankur Chavan:  Or any load balancer, like any load Kafka, Redis, which will be, which will work for this project. We have, we have kept the scope, uh, little less. So that's why we are not, uh, heavily into load balancer and stuff.
[29:01] Durvankur Chavan: Uh, so yeah, I, I think we could always scale further. Mummy yaar, aawaj kami karna.
[29:08] Durvankur Chavan:  Orchestration and recovery.
[29:09] Speaker 1:  Yeah, we can go to the next question.
[29:11] Durvankur Chavan:  Okay. Question, uh, block D.
[29:13] Speaker 1:  1.1, 3.16.
[29:15] Durvankur Chavan:  Uh, block D, orchestration and recovery. Question 3.16: Which, what states and transitions should a remediation job have from finding, selection, to review, failure, or cancellation?
[29:31] Durvankur Chavan:  Uh, some disturbances there, Devyansh on your side. I guess call, calling your disturbances there.
[29:38] Speaker 1:  From my side?
[29:40] Durvankur Chavan:  Uh, I think your side.
[29:44] Durvankur Chavan:  Uh, actually it goes away, but it returns after a while. It's fine, bearable.
[29:51] Speaker 1:  Okay, I'll try to fix it. Uh, actually, we can, actually we can do one thing. Uh, just off your mic whenever you're not speaking.
[29:56] Speaker 1:  And when you have to interrupt, then yeah. Okay.
[30:00] Speaker 1:  What was the question?
[30:02] Durvankur Chavan:  What states and transitions should a remediation job have from finding, selection, to review, failure, or cancellation? Let me just understand the question, what it is asking.
[30:19] Speaker 1:  Uh, it is actually, uh, describing the whole workflow from, uh.
[30:22] Durvankur Chavan:  Yeah, exactly.
[30:23] Speaker 1:  Finding it and to the cancellation part. If it is cancelled and if it is failed and all stuff like that. So we can develop the workflow in the.
[30:31] Durvankur Chavan:  In the later phases, yeah.
[30:32] Speaker 1:  We can understand the workflow. We have to obviously develop the workflow, uh, but we don't have the exact knowledge that how the entire thing is working. And brainstorming it, uh, right now doesn't make any sense.
[30:42] Speaker 1:  So, uh.
[30:43] Durvankur Chavan:  Okay. But I have a few ideas. Like, we could always do, like.
[30:47] Speaker 1:  For sure, sure. We can take those.
[30:48] Durvankur Chavan:  Like previo like we discussed previously, like collecting context, uh, generating patch, then I guess, uh, applying patch, then testing. Uh, then I think, uh, after testing, well, it depends whether the test passed/failed. Uh, we could go further branch from that.
[31:06] Durvankur Chavan:  I think that is what, uh, would.
[31:09] Speaker 1:  Yeah, that is very.
[31:10] Durvankur Chavan:  Like.
[31:11] Speaker 1:  Then PR preparation, human review.
[31:13] Durvankur Chavan:  Yes, yes.
[31:14] Speaker 1:  Uh, yeah, human review.
[31:16] Durvankur Chavan:  Approve/reject or change request.
[31:18] Speaker 1:  Yeah, I think that would. So it is mostly known and if, uh, something, uh, tedious to happen, we don't have to think it right now. While making, we will figure out few things.
[31:28] Speaker 1:  Yeah.
[31:29] Durvankur Chavan:  Okay. Okay. Question 3.17: How will the UI receive progress from a long-running job without treating a disconnected browser as a completed job?
[31:41] Durvankur Chavan:  Okay. Okay, I think we, uh, answered that question previously.
[31:47] Durvankur Chavan:  So it would update, uh, something in our database whether the job has been done or not. And if, uh, uh, we could always set a lim timel timer limit.
[31:57] Durvankur Chavan:  After that, it would recheck if the job has been done or not, uh, and retry. So even if a task is taking too long, uh, we could always, uh, if, if the task is taking too long because an agent looped itself, we could always, uh, begin the task again after a set amount of time.
[32:16] Durvankur Chavan:  Uh, yeah, that would be good, I think. Yeah, we cannot do much more than that.
[32:22] Speaker 1:  Yeah. Or we could always, uh, rely on the industry standards, uh, if there is further problems on this.
[32:30] Durvankur Chavan:  Yeah, we have two solutions: setting an interval and then whatever the industry standards are. So we can go that way also. Yeah.
[32:38] Durvankur Chavan:  Okay. Question 3.18: If same findings is submitted twice or twice or a worker retires, how will the system avoid duplicate work or duplicate PRs?
[32:50] Durvankur Chavan:  Hmm.
[32:51] Speaker 1:  I guess deduplication is always solved using, uh, IDs. So I think that would be also.
[32:57] Durvankur Chavan:  Yeah, we discussed it. We discussed it above also, no?
[33:00] Speaker 1:  Yeah.
[33:01] Durvankur Chavan:  Yeah, I don't have any idea. Can we? Uh, no, no.
[33:04] Durvankur Chavan:  We just discussed, uh, the idea of checkpoints and all. So, uh, a particular problem would have a particular ID and everything related to that problem would be, uh, marked as checked/unchecked, uh, in the database.
[33:18] Durvankur Chavan:  So even if one step fails, we could always retry from that step itself and do not, uh, have to begin entirely from the previous steps.
[33:26] Divyansh Srivastava:  Uh, I have a question. Like, uh, suppose, uh, if I'm working on a project and I just submitted a prompt related to, suppose that, uh, I have to change a certain functionality of a button. And that, uh, I am u and I don't have history of that session.
[33:43] Divyansh Srivastava:  So.
[33:44] Speaker 1:  Hmm.
[33:44] Divyansh Srivastava:  Uh, I just started again after few days, uh, another session, and I just give the same prompt for the same thing. So how it's going to check that the previous, like, these steps are already created or not?
[33:57] Durvankur Chavan:  I think we could always, uh, mention, uh, we could always maintain a local storage for that particular thing, uh, session history, uh, session data. And we could, uh, we could, uh, uh, take the metadata from the session, uh, which are stored on local device and update in our database. So, uh, it would be, uh.
[34:18] Durvankur Chavan:  You mean we are, we are going to use logs of previous session for, uh, checking it out.
[34:23] Speaker 1:  Uh, uh, yeah, similar kind of. Logs could be a possible solution, but logs actually take a lot of storage and stuff if you are having long sessions and all. So we can find some, uh, thing which is, uh, actually easy, some compressed form of data or something, or something.
[34:38] Speaker 1:  Because we are using LLM, we don't have to give all the information. But also we can attach a context with your project.
[34:44] Speaker 1:  Whenever you will start the session, then it will give the context, okay, I have done these things. These are the checkpoint, a sort of a to-do we can attach.
[34:51] Speaker 1:  Uh, not specifically a to-do, but something, uh, around the metadata we can attach that, uh, this is the progress. Yes.
[34:56] Durvankur Chavan:  Uh, okay.
[34:57] Speaker 1:  Yeah. Sorry, sorry.
[34:58] Durvankur Chavan:  Yeah, yeah.
[34:58] Speaker 1:  You can continue. I'll. Uh, so we can attach something with it so the LLM gets the context of the project rather than actually scanning the whole thing again and again.
[35:06] Speaker 1:  And you can also, uh, give the message to it that I have updated this button or something while giving it. You can, uh, give it.
[35:13] Speaker 1:  We can, uh, provide that feature also that I have added a button at, uh, just whole things just, uh, ruins and nothing is working. So that wise the LLM will understand whatever he has, uh, whatever the LLM has scanned in previous months or something and what changes you have made.
[35:27] Speaker 1:  So he will, uh, uh, give solution for the targeted files. So that could be a solution for that.
[35:33] Speaker 1:  Hmm. Yeah.
[35:36] Speaker 1:  Okay.
[35:37] Divyansh Srivastava:  I can, I can just show this on the UI. Like, uh, we can show the block of a checkpoint or you can just, like, uh, pop up or anything like that.
[35:48] Speaker 1:  Yeah, if it is okay, we can show it. But, uh, it is just for the context of the AI or the LLM to understand where the, uh, progress was left and from where he has to start. So nothing to do with the developer because he don't want it to be, uh, showcased again and again.
[36:03] Speaker 1:  But yeah, for LLM, it is very crucial part and we have to show it to LLM again and again whenever you, uh, start the session after a year or so. So if.
[36:11] Durvankur Chavan:  I guess.
[36:11] Speaker 1:  If we want to show, yeah, if you want to show.
[36:13] Durvankur Chavan:  Show it to the developer also. Because many a times developer wants to retrieve, uh, the previous steps or retrieve the previous code base.
[36:22] Speaker 1:  Uh, yeah, might be. But that is a leveraging feature that, okay, where I left and all. Uh, that is something which is not very necessary to, uh, overclumbs our, uh, dashboard.
[36:32] Speaker 1:  That should be a different thing. Uh, for us, the most important thing is wherever the vulnerability is and whatever patch we are giving.
[36:39] Speaker 1:  So that is the first pri, uh, uh, Devyansh, there is again a noise at your side. Uh, just mute your mic for a minute.
[36:46] Speaker 1:  Uh, yeah, just mute your mic for a moment. Uh, yeah, so I'm clear, right?
[36:50] Speaker 1:  Uh, that, that is not something which we have to definitely show. But, uh, yeah, that will be helpful.
[36:54] Speaker 1:  And if we get some place in our dashboard, we'll definitely add it. Uh, that will be something extra that we put on the dashboard.
[37:01] Speaker 1:  And that is not nice if we put on something extra because there will be, uh, many components, uh, already on it. So we can, uh, make some provisions for that.
[37:11] Speaker 1:  Uh, but yeah, we have to give it, uh, specifically for the LLM, everything, every context. That is very necessary.
[37:17] Durvankur Chavan:  Yeah, we'll figure it out later.
[37:19] Speaker 1:  Yeah.
[37:22] Speaker 1:  Okay.
[37:22] Durvankur Chavan: Next. Question 3.19: If a worker crashes after a branch is created, how can a later work discover? Kay hai rao?
[37:31] Speaker 1:  What happened?
[37:32] Durvankur Chavan:  Are you muted?
[37:32] Speaker 1:  Uh, yeah, just a second.
[37:35] Durvankur Chavan: Okay, yeah, sure. Jao na.
[37:42] Durvankur Chavan:  Okay. If a worker crashes after a branch is created, how can a later worker discover what already happened and continue safely?
[37:51] Durvankur Chavan:  Okay. If a worker crashes after a branch is created, how can a later worker discover what happened and continue safely?
[37:59] Durvankur Chavan:  Same checkpoint as we discussed.
[38:01] Speaker 1:  Yeah, yeah, yeah, yeah. Persistent checkpoint.
[38:04] Durvankur Chavan:  Yeah. Same thing. Okay.
[38:07] Durvankur Chavan:  I think also a worker is, uh, I think, uh, worker is, uh, something in Kafka, like, uh, the, the queues of worker and one worker handles one task. I guess it is also considering that as well.
[38:23] Durvankur Chavan:  Kafka and Redis is mostly same, like. Yeah, yeah, yeah.
[38:29] Durvankur Chavan:  Okay. Question 3.20: What explicit boundary will let, let the demo switch between real intent integrations and simulated adapters without confusing the results?
[38:44] Durvankur Chavan:  Uh, okay. What explicit boundary will let the demo switch between real integrations and simulated adapters without confusing the result?
[38:56] Durvankur Chavan:  I'm not able to understand this question. Uh, I think it, uh, it is asking what the boundary between demo and real integration, something like that.
[39:05] Durvankur Chavan:  I think the, uh, demo part is only, uh, once. A hard-coded part.
[39:09] Durvankur Chavan:  One-time build. Yeah, no, like, it is a one-time build.
[39:12] Durvankur Chavan:  I think it took a demo part very seriously, I think.
[39:16] Speaker 1:  It is saying that, uh, at the first prototype or whatever the demo we are presenting on the 9th of December, what, uh, will you change afterwards and, uh, what will be the most confusing and, like, everything around, uh, the scaling part and, uh, the rest of the things. Uh, we have. In short, complications will be increased later on.
[39:35] Durvankur Chavan:  Yeah.
[39:36] Speaker 1:  Yeah. Whatever, like, how we'll, uh, tackle with the real world problems. It is around that.
[39:41] Durvankur Chavan:  Yeah, or we can say it will answer only those things which we will ask.
[39:45] Speaker 1:  Hmm.
[39:45] Durvankur Chavan:  Yeah. Yeah. Stage demo.
[39:49] Durvankur Chavan:  Okay. It would be a stage demo.
[39:51] Durvankur Chavan:  Like, uh, we will already know what, uh, what things are going to be asked.
[39:55] Speaker 1:  Yeah, everything will be scripted, no? So he's asking the, uh, the questionnaire is actually asking us that after the demo things end and you are into real market, so what are the changes you'll make and, uh, what things will change. Uh, Devyansh, there is noise again.
[40:09] Speaker 1:  Uh, is it your mobile calling or something? Because it's constant.
[40:15] Durvankur Chavan:  Yeah, I'm, even I'm not able to understand because there is no noise in my room and everything is locked.
[40:20] Speaker 1:  No, actually, when you're talking, there is nothing much. But, uh, it starts just randomly in your background. So we can do one thing.
[40:25] Speaker 1:  If it's actually coming after a fixed interval, you can mute yourself when, uh, you're done speaking. And when you have to interrupt, yeah, we are okay with that if you interrupt.
[40:34] Speaker 1:  So just mute yourself and.
[40:35] Durvankur Chavan:  Yeah, I guess it is network noise or something.
[40:41] Speaker 1:  Most probably because there is no noise in my room.
[40:44] Durvankur Chavan:  Yeah.
[40:44] Speaker 1:  Yeah. I think this layer is, uh, okay, like, done.
[40:49] Durvankur Chavan:  Yeah. Uh, I think we could move on the next layer. Should we begin the next layer right now?
[40:53] Durvankur Chavan:  I'll stop the recording and begin. Uh, how many layers are remaining?
[40:59] Speaker 1:  Uh, just two.
[41:00] Durvankur Chavan:  Just two. This and five, right?
[41:02] Speaker 1:  Yeah. Yeah, yeah, yeah.
[41:04] Durvankur Chavan:  See, actually, there will be five to six questions which we already have understood and answered.
[41:09] Speaker 1:  Yeah, yeah, yeah. Most of the questions. Uh, some of the questions will be repeated.
[41:14] Speaker 1:  They are just there to solidify the findings. No, actually, this is very, uh, really helpful thing because while developing, developers should actually go again and again and do this thing and, uh, um, just make changes accordingly.
[41:28] Speaker 1:  Because, yeah, even after, uh, recording everything and doing everything, uh, we'll, uh, be lacking at some things. So this will already help, uh, this will be already helping us a lot.
[41:40] Speaker 1:  Yeah.
[41:41] Durvankur Chavan:  Yeah, let's move to the next question.
[41:44] Speaker 1:  Okay. Let's start.
[41:44] Durvankur Chavan:  Let me start a new meeting, a new note take.