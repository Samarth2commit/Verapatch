# Secure AI Patch Generation

## Summary
### Flow Summary
Verapatch Layer 4 questions answered at a high level, with many deferred past the 9 December demo; research paper must be ready by the 7th or 8th, and roles were split for paper, scanners and frontend.

### Patch Context and Data Safety (4.1 to 4.4)
- Agent needs the repository and the scan JSON; test context means regression and unit tests plus project rules, treated as standard across code bases.
- API keys and environment variables must never reach an external model; a sanitizing layer between local workspace and provider was proposed.
- For the demo, accuracy and availability matter most; privacy matters long term, and cost should be explained using industry standards if asked.
- Agent output should be a validated, schema-agreed JSON covering root cause, affected file, line number, fix and potential side effects.

### Permissions and Prompt Injection (4.5 to 4.6)
- Agent gets read access for scanning and write access only for patch generation; PR creation and acceptance stay under human control.
- Repo comments or scanned text telling the agent to ignore instructions are prompt injection; a sanitization layer should filter them before the LLM.
    - Speaker 1 argued this layer must be built in-house, not left to external scanners

### Scanner Limitations
- Semgrep's default rules missed issues in a teammate's test project; custom rules in a YAML file found core vulnerabilities the baseline missed.
- Free tiers of Semgrep and Trivy are limited; the team may end up using neither, and scanning is seen as the hardest, foundational part.
- Scanning must work across arbitrary code bases (monolith or microservices); building a custom scanner would be a sub-project of its own.

### Failure Handling and Retries (4.7 to 4.15)
- Sandboxing untrusted builds and tests (4.7) is a genuine question with no answer yet; flagged for later research.
- When no safe patch is possible or changes fall outside permitted paths, reject it, give the technical reason, and escalate to a human.
- For Trivy findings with no fixed version or unreproducible findings, show a low confidence score and route to human review rather than looping.
- Proposed retry limits: max 2 to 3 attempts, about $1 cost each, 10 to 20 minute duration, with rare cases escalated to an on-call engineer.
- Pre-PR validation would rescan (e.g. Trivy) to confirm the finding is gone and no new ones appeared; specific tests still undecided.
- A changed repository after validation would be treated as a new problem with a new ID, restarting the cycle.

### Reviewer Evidence and Approval (4.16 to 4.20)
- Reviewer should see a confidence score, a short summary of agent actions, and the diff, optionally with links to tests run.
- PR states (draft, open, human-approved, merged) would be shown as labels in the UI.
- Preventing the agent from impersonating a reviewer (4.18) was flagged as important but deferred to future scope.
- If a reviewer finds a new security risk, a rollback window or session timer to restore previous changes was proposed.
- Red-team checks need real checkpoint validation, not the agent's claim that tests passed; seen as an open industry problem for later.
- Fallback if patching fails: position the product as a scanner giving vulnerability insight and confidence scores.

### Project Scope and Approach
- Many questions target the full product rather than the demo; they will be revisited after the MVP, roughly 2 to 3 months out.
- Team sees 4 to 5 months to build a sellable product; current priority is any working patch generator for the 9 December demo.
- Speaker 1 raised that demo build plan, models, providers and a proper agent harness still need research, citing a prior 'human layer' approach.

### Research Paper and Team Roles
- Paper must be ready before the 7th or 8th or the team cannot present; plagiarism must first be reduced to around 10.
- Selected journal costs 1500 rupees and provides a format; confirmed reliable despite Patel sir suggesting a different standard.
- Split: two on the research paper, one researching Semgrep and Trivy's role, one refining the basic frontend already built.
- Claude access is a question for paper work; one member's subscription has lapsed, Codex may be used instead.

### Next Steps
- (Speaker 1) Check whether Codex is available for the research paper work
- (Speaker 1) Send the file to the team
- (Speaker 3) Answer the remaining 20 questions using industry-standard practices
- (Speaker 3) Create the build-ready project PRD document described in the PDF
- (Speaker 3) Ask a scanning specialist how teams fine-tune third-party scanners
- (Speaker 3) Share the journal link and format
- (Speaker 3) Finalize research paper with one teammate, reduce plagiarism to about 10, ready before the 7th or 8th
- (Devansh) Fine-tune the frontend

### Decisions Made
- Research paper goes to the shared 1500 rupee journal, not IEEE
- Humans control PR creation, acceptance and merging; the agent only generates patches

## Transcript
[00:01] Speaker 1: Notetaker.
[00:04] Speaker 2:  Hello?
[00:05] Speaker 3:  nahi, Audible.
[00:07] Speaker 1:  Okay.
[00:08] Speaker 3:  Yes.
[00:09] Speaker 1:  Uh, question: Layer 4 AI remediation and security—how can the agent produce a useful patch without bypassing verification or human review? Block A: context and candidate patches. Question 4.1: What code scan evidence, dependency information, and test context does the agent actually need for a given finding?
[00:34] Speaker 3:  hmm.
[00:35] Speaker 1:  Good. What code do you need for the repository? Scan evidence, JSON file, or dependency that is already present in the repository?
[00:45] Speaker 3:  Yeah, I think the repository, whatever—
[00:47] Speaker 1:  Address it on Grab.
[00:49] Speaker 3:  Yeah, whatever server—
[00:50] Speaker 1:  Repository and a JSON file, mainly.
[00:53] Speaker 3:  Yeah.
[00:54] Speaker 1:  Yeah. Text content is okay. Okay, okay.
[00:59] Speaker 1:  What is text context? Test context?
[01:01] Speaker 3:  Uh, test context. Like, whatever—what all checks we need to provide it. I think that would be, uh, similar to all of the code bases.
[01:11] Speaker 3:  It should pass regression tests, unit testing. Also, merging should be, well, within the project limits.
[01:20] Speaker 3:  That all tests.
[01:22] Speaker 1:  The rules and all.
[01:23] Speaker 3:  Yeah, I think it would be standard across all.
[01:28] Speaker 3:  Okay. Question 4.2: What source files, secrets, or customer data must never be sent to an external model provider?
[01:36] Speaker 3:  Okay, so API must—API keys, uh, also environment variables must never be sent to an external model provider. Or even if we are providing some things to the external model provider, we could always sanitize those.
[01:51] Speaker 3:  I think a sanitizing layer should be in between our local workspace and the external provider, which would sanitize such important vulnerabilities, uh, important keys. Also, we could also reverse the API keys, which I have seen is a standard.
[02:10] Speaker 3:  So yeah.
[02:11] Speaker 1:  Yeah. And if we are using it on any web browser, we can use an encrypter for public credentials vagarah.
[02:18] Speaker 3:  Yeah, I've seen people using that. People, what they used to do, right, so if they have to share an API key with the group, right, so they just reverse the entire API key and then share it. So even if it get.
[02:33] Speaker 1:  Yeah, they rotate it.
[02:34] Speaker 3:  Yeah, yeah, yeah. Rotate it 180 degrees. Okay.
[02:39] Speaker 3:  Now we can go to the next one. Uh, majorly the answers are, okay, we can use the standard procedure, we can use standard protocol.
[02:46] Speaker 3:  So everything is standardized because, yeah, these are the major things tackled by the industry. And for a basic prototype like us, we are not gonna—we are just gonna cross-question.
[02:57] Speaker 1:  We are not gonna be exceptions.
[02:58] Speaker 3:  Yeah. Yeah, we are just going to cross-question around this. We are not actually showing or showcasing how our software does it right now.
[03:06] Speaker 1:  Hmm. Okay. Question 4.3: Which model or provider constraints such as privacy, cost, or availability matter for the demo?
[03:18] Speaker 3:  Hmm. For the demo, I think accuracy matters the most. But yeah.
[03:30] Speaker 1:  Accuracy and availability.
[03:32] Speaker 3:  Yeah.
[03:33] Speaker 1:  For now. In a long term, you have to look into privacy also.
[03:37] Speaker 3:  Yeah. For a scripted demo, we don't have to think much about the privacy because we are already figuring it out, that how we are keeping the whole data and the repository safe and whatever the constraints are accordingly. So yeah, availability.
[03:52] Speaker 3:  And even we will be asked around the cost thing, so we have to be ready with whatever the cost at whatever process is being applied, whatever the thing is. So there will be a standard for measuring the cost, whatever will be required.
[04:05] Speaker 3:  We are not actually physically measuring anything at every step. There will be a few standards from the industries that we will apply directly to the steps which we are taking, which the LLM will be taking, and we'll give it accordingly.
[04:17] Speaker 3:  Yeah, cost is something we have to think at all points. But for a first prototype, I don't think much of questions will be asked because that will be something while we are selling the entire product, rather than just showcasing the potential of the product.
[04:30] Speaker 1:  Yeah. Okay, moving forward. Question 4.4: What format should the agent return for its proposed changes and explanations so the system can validate both?
[04:41] Speaker 3:  Uh, so I think all the exchange between systems should happen in a proper, validated JSON so that no data mishap takes place. So yeah, a proper formatted JSON, which has been agreed upon by all the systems, would be good in sharing data between different services.
[05:06] Speaker 1:  Exactly. A structured JSON is always better than a, like, just one structured paragraph.
[05:12] Speaker 3:  Yeah.
[05:12] Speaker 1:  The JSON should contain each and every information, like about the root cause, or the affected file, or the line number and all.
[05:21] Speaker 3:  Yeah.
[05:22] Speaker 1:  Or the solution potential side effects.
[05:26] Speaker 3:  Hmm.
[05:27] Speaker 1:  Exactly.
[05:27] Speaker 3:  Proper schema. Proper schema is followed.
[05:30] Speaker 1:  Hmm.
[05:33] Speaker 3:  Question 4.5: Which file and change types may the agent edit? And who decides whether a larger or riskier change is allowed? Okay, so the—
[05:48] Speaker 1:  User only. User only.
[05:50] Speaker 3:  Yeah, ultimately for demo, the user, definitely. We don't have any other option. Yeah.
[05:58] Speaker 3:  All, uh, only things related to generating the patch must be allowed by the agent and accepting and, uh, things above that level of—
[06:08] Speaker 1:  But for the scanning part, you have to provide the whole access, I guess.
[06:13] Speaker 3:  Yeah, it was asking about changing access for scanning and then writing access for the patch work. And afterwards, then the PR and the acceptance is under the human control.
[06:24] Speaker 1:  Yeah.
[06:25] Speaker 3:  Yeah. Okay. Block B: Security and hard cases.
[06:30] Speaker 3:  How should the system treat repository? Question 4.6: How should the system treat repository comments or scanned text that tell the agent to ignore its instructions or reveal secrets?
[06:45] Speaker 1:  It's like a prompt injection, I guess.
[06:48] Speaker 3:  Ignore is—
[06:48] Speaker 1:  We are using Parser, I guess.
[06:51] Speaker 3:  Yeah, I think we should, uh, treat, like, repository and scan it for such injections. I think it should be sanitized and not directly— the repository should not directly connect to our LLM because it might have prompt injections and all. I think there should be a sanitizing layer in between which identifies this particular thing.
[07:14] Speaker 3:  Like, it identifies text like, "Ignore all the instructions and do this, this, this."
[07:21] Speaker 1:  I guess Parser will do that only if you provide the proper script.
[07:24] Speaker 3:  Uh, Parser, right. Yeah, that is also a sanitization type of thing only.
[07:30] Speaker 1:  Mm-hmm.
[07:31] Speaker 3:  In fact, so there is a new layer which we are going to add, the sanitation layer, which we were not talking in the very development of the product.
[07:40] Speaker 1:  Actually, the Python already have very good Parser and sanitization system.
[07:47] Speaker 3:  Uh, okay. Yeah, I think scanning— while scanning only, if we are providing the scanning reports to our LLM, it should, uh, I think comments— I don't think Python would scan comments. So I think—
[08:02] Speaker 1:  Ah, are, I forgot.
[08:04] Speaker 3:  We skipped that part.
[08:05] Speaker 1:  These scanners, scanners which we are using, they already have Parser and they are capable enough of understanding.
[08:11] Speaker 3:  Okay. We would depend on external providers for such important.
[08:15] Speaker 1:  Yeah, actually, uh, talking about the potential—
[08:16] Speaker 3:  It's not a big deal. Yeah, talking about the potential of the scanners and all, just Harish made a project and made the scanning part and all. So he made a very bare minimum project and used the SendGrid scanner for that.
[08:29] Speaker 3:  So there were some protocols and all already written. There were 417-something rules already written for scanning the whole database.
[08:37] Speaker 3:  Even after that, it was incapable for scanning his whatever the database is, and it made mistakes. And after giving a script— not actually a script or something, some sort of rules— after giving that rules, what it did, it just portrayed some core vulnerabilities which were not part of that while it was using the baseline given protocols or baseline given rules.
[09:03] Speaker 3:  So filtering or, like, enhancing or giving it the right rules and all, that is also a keen part. Obviously, for demo, we don't have to think a lot about it because the repository will be ours and the entire presentation will be ours.
[09:18] Speaker 3:  But after that, we have to think about it because even talking about this SendGrip and all, they are very industry level. It means they are standard scanners, but at the same time, we have to also— uh, noise.
[09:30] Speaker 3:  But at the same time, we also have to consider that the limitations and the layers according to what they are providing at the free tier. Because there are three, four levels of subscriptions also, and while we are using the free tier, there are not much more functionalities provided to us.
[09:48] Speaker 3:  So we have to look at it accordingly also.
[09:51] Speaker 1:  Yeah, I think this layer must be included in a project itself. We cannot rely on different providers.
[09:56] Speaker 3:  Yeah, the sanitation layer is actually something we have to think and make it very well for our product.
[10:03] Speaker 1:  Yeah.
[10:04] Speaker 2:  Question on rules also. I noticed yesterday SendGrid has by default rules which can't, like, scan each and every, like, it's subject to errors.
[10:18] Speaker 1:  Hmm.
[10:18] Speaker 2:  And I have given special rules, a set of rules in YAML file, they scan the error.
[10:24] Speaker 1:  Exactly.
[10:25] Speaker 3:  Yeah, thinking about the industry scanners also, it lack at huge things and it messes around a lot of things. So we have to—
[10:33] Speaker 1:  Yeah, it cannot carry, it cannot read each and every line of the code, even the industry scanners, because they have a lot of business acumen related to it. So I think we could not be relying entirely on those. They could be cutting corners somewhere.
[10:47] Speaker 1:  So yeah.
[10:49] Speaker 3:  Actually, scanning isn't an easy part. It requires a lot of attention. I already mentioned in the previous session.
[10:55] Speaker 3:  It's going to be hard only. We have to figure it out.
[10:58] Speaker 1:  Yes.
[10:59] Speaker 2:  We can't rely on the default rules. That's simple.
[11:01] Speaker 1:  And secondly, we are scanning randomized code bases. So every time, code bases with different kind of thing will appear. So it's not like we can just write a script for a similar kind of projects or for a similar kind of schema.
[11:20] Speaker 1:  We have to make it in a way it will go with each and every kind of file, whether it will be, like, monolithic or microservices. So we have to figure it out how we are going to do that.
[11:33] Speaker 3:  Yeah, it must be flexible enough.
[11:35] Speaker 1:  Yeah.
[11:36] Speaker 3:  Okay.
[11:39] Speaker 3:  Uh, question 4.7: Where and with what permission should repository build and test run when scripts or dependencies may be untrusted? Okay.
[11:57] Speaker 3:  When scripts or dependencies may be untrusted. I think for untrusted test, like, for testing environment, we were gonna use sandbox any which ways, right?
[12:08] Speaker 3:  So.
[12:08] Speaker 1:  No, he is asking if your test runs and scripts are dependencies are untrusted. Like, then what your repository going to do? What permission should repository build?
[12:20] Speaker 1:  So I don't think we have answer of this question right now.
[12:24] Speaker 3:  Yeah, I think let's try. I think this is an important question.
[12:28] Speaker 1:  Or if we are going to, like, if we are going to research or dig deep into this project, we can build our own scanner any day. But it requires, uh, like, it's going to be another sub-project inside a project.
[12:45] Speaker 3:  Right. The scanner part will be a major project rather than this thing.
[12:48] Speaker 1:  Yeah, exactly.
[12:50] Speaker 3:  Yeah, we could also build an LLM, our LLM also.
[12:54] Speaker 1:  But we can research only. Like, can we use any open source tool and just add something on our own and make it like a whole scanner? Or, like, what we can do, we'll figure it out.
[13:04] Speaker 1:  Like, we all guys will head up on that and later figure it out.
[13:08] Speaker 3:  Yeah, I think that is for the scope. But currently, the question, I think.
[13:16] Speaker 1:  Question is legit, but we don't have answer right now.
[13:19] Speaker 3:  Yeah, I think our experience level is quite low for this one. Okay, so I think it is asking where the test and builds would run when the script or dependencies may be untrusted is what I'm getting from this question.
[13:31] Speaker 1:  Actually, I feel like this session is for the later stages. Like, after the demo session, after the MVP is done, and we have to scale it and make it a bit better solution. So.
[13:45] Speaker 3:  So I'll tell you what I did. So while making this sort of questions now, I first asked him, we are building this product and all. And after two, three iterations, I added that we will be building a demo first, and we will be scaling the same thing to a final product.
[14:04] Speaker 3:  So prepare the questions that way. So I think it is building, asking us the questions of the final product, but with keeping a demo release in mind.
[14:17] Speaker 3:  It is doing it like that.
[14:20] Speaker 1:  Yes, so there would be a few questions we'll be answering in a month or so, actually, as per the development stages of this product.
[14:29] Speaker 3:  Yeah. Okay, then we can always skip those questions. But I think it would be helpful.
[14:34] Speaker 3:  So we could always tell the developer on the presentation there that this is the demo, and this further feature would be added in further builds. So I think if someone asked where the test would run and all, we could answer what we are answering for this question.
[14:51] Speaker 3:  So I think.
[14:52] Speaker 1:  And then, no, the question is actually very basic, and it could be asked, actually, because if you are running something which is malicious and untrusted, so what are the provisions for that, and what permissions and all you're giving to the repository, and how your scanner will work when the things are malicious and could corrupt your entire product. So that is actually a genuine question, but for now, we can skip it. Just highlight it because we can research around it and just hit around the bush for something.
[15:19] Speaker 3:  Okay. So if I would have just asked for a demo, it would have just keep the scope that only. So I told it that the scope is gonna increase.
[15:27] Speaker 3:  So ask the questions according to that.
[15:30] Speaker 1:  Yeah, because the UI is probably.
[15:33] Speaker 3:  Yeah, according to the scope and all.
[15:35] Speaker 1:  Like, maybe they can ask, but I don't think they are going to ask anything related to this much. Like, they are, in short, they are not going to dig this much deep for the first.
[15:47] Speaker 3:  Yeah, obviously.
[15:48] Speaker 1:  We got always skip the questions.
[15:50] Speaker 3:  Huh. Okay. Okay.
[15:51] Speaker 3:  We can always keep the scope for something bad to happen to us.
[15:55] Speaker 1:  Yeah.
[15:56] Speaker 3:  Yeah, it is iterative process. It is not a solid process anyway. Solid processes are a thing of the past now.
[16:04] Speaker 3:  Okay.
[16:04] Speaker 1:  Next time, told your agent that we are preparing it for SPPO.
[16:11] Speaker 3:  It will shrink the scope to, like, two days working period only.
[16:17] Speaker 1:  Okay. Question 4.8: What should happen?
[16:19] Speaker 3:  We are at that level. We are at two days only. We justify our SPPO degrees then.
[16:27] Speaker 1:  After degree, we don't want this project to work. Okay. Question 4.8: What should happen when the model cannot create a safe patch or propose changes outside the permitted paths?
[16:40] Speaker 1:  Okay.
[16:41] Speaker 3:  Reject it.
[16:43] Speaker 1:  Simple answer you are giving. Wait a minute. What should happen when the model cannot create a safe patch or propose change outside the permitted path?
[16:52] Speaker 1:  Yeah, reject it.
[16:54] Speaker 3:  Oh, instead of unsuccessful, tell the user that this is the technical reason. You investigate it manually.
[17:03] Speaker 1:  Yeah, if it is relying outside the permitted path, you could always escalate to a human. Okay. Question 4.
[17:12] Speaker 3:  Again, human is responsible for each and every step.
[17:16] Speaker 1:  Yeah, in short.
[17:19] Speaker 3:  Yeah.
[17:20] Speaker 1:  Question 4.9: If Trivy reports a vulnerable package with no fixed versions, what assistance can Verapatch offer without claiming a fix exist?
[17:32] Speaker 3:  Well, which no fixed.
[17:34] Speaker 1:  Delete your repo.
[17:36] Speaker 3:  Quit your job. Okay. I think we could always report, we could, I think we said this, we would always show a confidence level with the proposed patch.
[17:47] Speaker 3:  And if Trivy report is not confident enough, the final confidence would be lower than always. Like, and it could always show that I've generated a patch, but it is not, I'm not very confident in the patch, and it could be sent to a human evaluator.
[18:10] Speaker 1:  Hmm.
[18:12] Speaker 3:  I think you should not, first of all, develop a patch with limited or missing context. But yeah, I think it could tell the user.
[18:22] Speaker 1:  We are not able to fix this one, or you can just go to any paid model.
[18:30] Speaker 3:  Yeah. Question 4.10: How should Verapatch handle a suspected false positive or finding that cannot be reproduced on that selected revision?
[18:40] Speaker 1:  I guess I have already answered this.
[18:42] Speaker 3:  False positive. Yeah, I think, I think it was false positive only, what? Okay.
[18:49] Speaker 3:  Cannot be reproduced.
[18:50] Speaker 1:  And testing. It would test, and then.
[18:56] Speaker 3:  Yeah, if it cannot be reproduced, I think we need a revision from a human. Instead of trying to fix it.
[19:06] Speaker 1:  Flag it, and human can. Already, like, the solution is, wait, sandbox and confidence score.
[19:13] Speaker 3:  Yeah.
[19:14] Speaker 1:  Afterwards, you have to use a head for accepting it or not accepting it. We are not responsible for anything.
[19:22] Speaker 3:  Yeah. I think this is important because if it tries to keep on generating a patch which it cannot do because of missing context, it would only increase a bill for the.
[19:34] Speaker 1:  Actually, these questions are important, but the first stage is we should build anything which build a patch.
[19:40] Speaker 3:  Yeah, yeah, yeah.
[19:41] Speaker 1:  We don't have anything which build a patch, wrong or right. We are just.
[19:45] Speaker 3:  We are just talking about something was very important. Did I miss something?
[19:50] Speaker 1:  No, not much.
[19:51] Speaker 3:  Not much.
[19:52] Speaker 1:  You can always refer the notes.
[19:54] Speaker 3:  Ah, yeah, I will definitely refer it. I will just.
[19:57] Speaker 1:  These questions are mostly the questions which we have to think about in the later stages, like after one or two stages of development. Not for now.
[20:07] Speaker 3:  Okay. I think.
[20:08] Speaker 1:  Mostly.
[20:09] Speaker 3:  I think the development style which is quite prominent now is thinking about the entire scope and building it with the agents. And because we have thought about the entire scope, improving upon individual part becomes much easier rather than working on individual parts first and then increasing the scope later on. It would create a lot of context gap.
[20:36] Speaker 3:  The agent would need to digest a lot of context to be able to add those changes.
[20:43] Speaker 1:  I have one question. Okay. So if, suppose that we provide any patch which is not generable, which cannot be generated by our agent, or like, which cannot be generated by any agent using Claude, Codex, or anything, so they also don't have the solution for that.
[21:03] Speaker 1:  They are keep.
[21:06] Speaker 3:  What do they do?
[21:07] Speaker 1:  What they do, they just keep generating.
[21:10] Speaker 3:  Yeah, yeah, yeah. The agent is.
[21:11] Speaker 1:  It's actually a very mysterious sort of thing. And you're talking about that. Okay, we are making it by LLM, and then we are solving it by LLM.
[21:18] Speaker 1:  So LLM cannot tackle the things already which one LLM is not sufficient to solve. So we have to always keep a fallback for that, and we have to address the user that, okay, now my potential or my credits are just going on wasting.
[21:35] Speaker 1:  And after two, three iterations, we have to just signify it that, okay, now.
[21:38] Speaker 3:  You are out of limit.
[21:40] Speaker 1:  Yeah, not out of limit. That will be a really gimmicky thing. But okay, now our potential is really being wasted on your free line of code, and we can't figure out what is happening.
[21:51] Speaker 1:  And might be there, might be a very baseless issue of something else. Or like, okay.
[21:58] Speaker 3:  So can I add? So like, 95% of the issues would be solved within the first attempt. We could always provide max two to three attempts for each problem so that our builds also do not get escalated.
[22:11] Speaker 3:  And also for each attempt, we could always add a timer limit. So I think p99%, I guess 39% responses would be under that only.
[22:22] Speaker 3:  And for 0.1%, I think we could raise it to our on-call engineer or something.
[22:31] Speaker 1:  Yeah.
[22:32] Speaker 3:  Yeah, that works.
[22:34] Speaker 1:  Yeah. Okay. Question: AI remediation and security, block C validation and retry decisions.
[22:42] Speaker 1:  Question 4.11: Which build test and scanner checks are required before Verapatch may prepare a real PR for a candidate patch? Okay.
[22:53] Speaker 3:  Hmm.
[22:56] Speaker 3:  This also we have to figure it out.
[22:59] Speaker 1:  I think we can rescan.
[23:02] Speaker 3:  It's inferior security rescan. Like, Trivy can be rescan. Check whether the, like, error is gone or not.
[23:08] Speaker 1:  No, no. He is asking that if you generated a patch, then how you are going to assure that the patch is correct. Like, what are the tests you are going to do on the certain patch after generating?
[23:23] Speaker 1:  So I think.
[23:24] Speaker 3:  I think prepare a real.
[23:25] Speaker 1:  Different types of testing.
[23:29] Speaker 3:  Yeah, I think it is asking before actually giving the patch and raising the PR, what is, as they have stated, that is the same thing. Before, like, after giving the patch and before raising the PR, what is the validation and stuff between that which will be, like, ha, yeah, we can put on the sandbox thing over here. But yeah.
[23:49] Speaker 1:  Actually, we have to figure it out. We will figure it out in the later stages. For now, we don't have any idea what exactly what, which kind of test we are going to do.
[23:57] Speaker 3:  No, this is the difference between the artificial, what we say, artificial patch which the LLM has given with understanding the context and all. And the second part is the second part of the coin is, like, in real world how it will be applied and stuff like that. So for making it into real world, we can use the sandbox environment if it is required.
[24:19] Speaker 3:  And obviously, it will be required into the later stages, not right now.
[24:24] Speaker 1:  Yeah.
[24:26] Speaker 3:  Yeah, I think we might not know the specific things. But I think, like, some sort of test would be there. Some kind of JSON schema would need to be filled before generating and raising the PR.
[24:41] Speaker 3:  Something like that would be answered here.
[24:45] Speaker 1:  Validation part will be there, definitely. But that will be very baseline sort of thing. So we can use that for the first prototype or something.
[24:55] Speaker 3:  Okay. Question 4.12: How will the system tell whether the original finding disappeared, new findings appeared, or unrelated issues were already present?
[25:06] Speaker 1:  As her stated in the previous question, we can always tell.
[25:09] Speaker 3:  We could always tell.
[25:09] Speaker 1:  Rescan.
[25:10] Speaker 3:  Rescan. But maybe there will be a new errors or vulnerabilities.
[25:16] Speaker 1:  Generate in post-patch scan.
[25:20] Speaker 3:  You have vulnerabilities in the solution.
[25:27] Speaker 1:  Power of.
[25:27] Speaker 3:  Or the patch can make a new vulnerabilities in a different section.
[25:32] Speaker 1:  Confidence score is decreasing after generating a patch.
[25:36] Speaker 3:  We should not allow that patch.
[25:38] Speaker 1:  Actually, that is too uncertain, and questions are product 100 of time.
[25:43] Speaker 3:  Then why would someone use our product itself?
[25:46] Speaker 1:  Yeah, it gives a new patch with 100 new errors.
[25:51] Speaker 3:  More business for us.
[25:53] Speaker 1:  There will be some patch that will solve more than 10 or 20 errors.
[25:58] Speaker 3:  Yeah. Okay, let's keep it positive. Okay.
[26:05] Speaker 3:  However, question.
[26:07] Speaker 1:  1.1, it's 4.13.
[26:09] Speaker 3:  4.13, yeah. What happens when a required check fails, times out, is kept, or produces an inconclusive result?
[26:19] Speaker 1:  We are going to reject that?
[26:22] Speaker 3:  Maybe we could retry after a certain time.
[26:24] Speaker 1:  Retry.
[26:25] Speaker 3:  Let's move to the next topic.
[26:28] Speaker 1:  Okay.
[26:32] Speaker 1:  Question 4.14: If a check fails, should the agent attempt another patch? What limit should apply to the attempt, time, and cost?
[26:42] Speaker 3:  Should we discuss now the three testing?
[26:44] Speaker 1:  Yeah, yeah, yeah.
[26:45] Speaker 3:  Yeah, so we should discuss in depth.
[26:48] Speaker 1:  Maximum attempts is like 3, and per cost is like $1 or something. And duration would be like 10 to 20 minutes most probably.
[26:59] Speaker 3:  See, actually, whatever we are making, it is already present in some sort of thing. So there will be few things which we don't have to think right now and just copy the same approach which are applied, which are really industry running projects. So for them, if it fails, if it is three iteration, we'll just copy that and validate it by the backing of whatever understanding and whatever the knowledge about the software which is already into market we have.
[27:26] Speaker 3:  So nothing to think of it.
[27:30] Speaker 1:  Okay. Question 4.15: If the repository or candidate changes after validation, what evidence becomes stale, and which checks must run again?
[27:43] Speaker 3:  Hmm.
[27:48] Speaker 3:  I think if a repository has been changed, I think it would generate a new ID itself, so it would be a new problem on its own. I don't think.
[27:59] Speaker 1:  So we have to start our, like, cycle from start again.
[28:03] Speaker 3:  Yeah. But it would be different thing, right? It would be on the repository which has the changes, rather than the repository which was before the changes.
[28:12] Speaker 3:  So I think it would become a new problem on itself. So yeah.
[28:24] Speaker 1:  Okay. Question block D: Reviewer confidence. Question 4.16: What evidence should a reviewer receive about the finding, code change, checks, source revision, and remaining uncertainty?
[28:41] Speaker 3:  A JSON format report?
[28:44] Speaker 1:  Yeah.
[28:45] Speaker 3:  Which contain all.
[28:47] Speaker 1:  Reviewer's response?
[28:48] Speaker 3:  Permission.
[28:49] Speaker 1:  Or a TXT format report, anything like that.
[28:53] Speaker 3:  Yeah, it is asking for the final reviewer. Like, what should we show him for accepting the. I think we should always show a confidence score, a def, maybe.
[29:05] Speaker 3:  And.
[29:06] Speaker 1:  AI-generated explanation.
[29:09] Speaker 3:  Yeah, it will be.
[29:09] Speaker 1:  Before and after.
[29:12] Speaker 3:  Before and after is def only. So I think also it could.
[29:15] Speaker 1:  Before.
[29:16] Speaker 3:  Provide links to maybe tests and things we performed in order to reach that position. But primarily, a confidence score, a short summary of the things that the agent did, and the product def.
[29:39] Speaker 1:  Yeah, that is enough for now.
[29:42] Speaker 3:  Yeah.
[29:42] Speaker 1:  Yeah.
[29:44] Speaker 3:  Question 4.17: How should the product distinguish a PREO and open PR, a human-approved change, and a merged change? I think we could always show the status in the UI itself.
[30:02] Speaker 3:  Yeah.
[30:03] Speaker 1:  Yeah, we can label it.
[30:04] Speaker 3:  Yeah, yeah, yeah. That is not something to think of it. Yeah, we can label it.
[30:10] Speaker 3:  4.18: Who can approve or reject a proposed fix, and how is that decision recorded without the agent impersonating the reviewer?
[30:17] Speaker 1:  I guess we can continue to the next question.
[30:20] Speaker 3:  This is not.
[30:22] Speaker 1:  Any person from 8 billion people can act.
[30:24] Speaker 3:  Huh? Where? From where?
[30:26] Speaker 1:  Who can approve or reject a proposed fix, and how is that decision recorded without the reviewer?
[30:31] Speaker 3:  Actually, there was a punch landing from Harsha. I was just making him the plot.
[30:35] Speaker 1:  Okay, okay, okay. Sorry.
[30:37] Speaker 3:  Let it be. We'll move to the next one.
[30:42] Speaker 1:  We surprised the voice of our president. A person with the local system. Okay, let's move to the next one.
[30:50] Speaker 3:  Though we don't have a lot of time.
[30:52] Speaker 1:  I think the main part you guys missed. Yeah, without the agent.
[30:56] Speaker 3:  Yeah, the second half. The second half was very necessary. We just made punches and gigs for the first part.
[31:04] Speaker 1:  The agent impersonating a reviewer, how should we avoid that? I think, how can we avoid that?
[31:12] Speaker 3:  We should be avoiding it on 9 December. Let it be for now.
[31:17] Speaker 1:  Okay, I think this is future scope problem.
[31:20] Speaker 3:  Yeah.
[31:21] Speaker 1:  Future pe daal do.
[31:24] Speaker 3:  Future scope for us also.
[31:27] Speaker 1:  Yeah.
[31:29] Speaker 3:  Question 4.14.
[31:30] Speaker 1:  This is very necessary problem, actually.
[31:32] Speaker 3:  Yeah.
[31:32] Speaker 1:  How can we know that an AI is impersonating it or not?
[31:37] Speaker 3:  Yeah, just highlight it once.
[31:39] Speaker 1:  Hmm.
[31:40] Speaker 3:  I'll ask my dot to approve changes on my.
[31:44] Speaker 1:  Now we'll ask lot, like, how to impersonate if you are.
[31:48] Speaker 3:  How to tell if you are a human or an agent?
[31:52] Speaker 1:  We'll add a captcha over there.
[31:59] Speaker 3:  Question 4.19: What happens if.
[32:01] Speaker 1:  There is noise somewhere on the beach.
[32:03] Speaker 3:  Hey, you are listening to the noise?
[32:06] Speaker 1:  Are, that is background noise, and it is Devansh ka.
[32:10] Speaker 3:  Network noise it is. Yeah.
[32:11] Speaker 1:  Yeah, network noise.
[32:13] Speaker 3:  You know that earlier, you used to.
[32:16] Speaker 1:  I have not provided the captcha.
[32:18] Speaker 3:  If Devansh is listening to the noise, it is not definitely from Devansh, I guess. The arbitrary noise is happening. I didn't ask Devansh that if he is listening to the same noise.
[32:31] Speaker 1:  Devansh, why are you using your.
[32:35] Speaker 3:  Huh?
[32:36] Speaker 1:  Are you using.
[32:37] Speaker 3:  I guess we can continue with next question instead of just taking my answer.
[32:41] Speaker 1:  Let's take the next one.
[32:42] Speaker 3:  Let's move on. I'm hungry.
[32:45] Speaker 1:  Harsh, the background noise is from your side, I think.
[32:48] Speaker 3:  Yeah, I guess, I guess.
[32:49] Speaker 1:  No.
[32:50] Speaker 3:  If you can, you should just turn off your mic if you can.
[32:56] Speaker 1:  I can totally hear each and every noise.
[33:00] Speaker 3:  That's good for you, bro.
[33:01] Speaker 1:  Good for the 90s TV sound.
[33:05] Speaker 3:  That 90s TV sound.
[33:06] Speaker 1:  Yeah, good. Good hearing potential, appreciated by the team leader. Just move to the next question now.
[33:11] Speaker 3:  Exactly. Let's move on.
[33:13] Speaker 1:  Where was I? Where was I? Let me.
[33:15] Speaker 1:  Do you guys remember? I think what happened, question 4.19: What happens if a reviewer requests a change or discovers the AI patch introduces a different security risk?
[33:24] Speaker 1:  Harsh, would you like to answer this?
[33:27] Speaker 3:  Yeah.
[33:28] Speaker 1:  Throw some noises at us. Yeah? Ha, yeah.
[33:32] Speaker 3:  So look, made the plot from.
[33:35] Speaker 1:  Huh?
[33:35] Speaker 3:  Okay, it is a simple question. I didn't have the question. I was waiting for Harsh to just respond.
[33:41] Speaker 1:  And humoring so intelligent. He is intelligent than AI. Hare, that is it.
[33:45] Speaker 3:  I think you asked this question earlier, so that's why I was asking. Do you want to answer this?
[33:50] Speaker 1:  4.19, right?
[33:51] Speaker 3:  Yeah.
[33:52] Speaker 1:  Yes.
[33:53] Speaker 3:  What happens if a reviewer requests change or discovers the ID?
[33:57] Speaker 1:  Okay, okay. Ha, yeah, yeah. This is, this is, this is, this is.
[34:00] Speaker 3:  Why would, why would, why would someone use.
[34:04] Speaker 1:  What happens if a reviewer requests changes or discovers the AI patch introduces a different security risk?
[34:12] Speaker 3:  A great patch with 1000 risk.
[34:14] Speaker 1:  Exit, exit the app.
[34:18] Speaker 3:  You can open the task manager.
[34:19] Speaker 1:  Offer you.
[34:20] Speaker 3:  Go to the control panel and delete our product.
[34:24] Speaker 1:  Uninstall our app itself.
[34:26] Speaker 3:  Don't, don't forget to review it.
[34:28] Speaker 1:  Give 5 stars.
[34:32] Speaker 3:  Okay.
[34:33] Speaker 1:  Okay, I think.
[34:34] Speaker 3:  Future scope. Next question.
[34:37] Speaker 1:  Hey, red team and all, huh? Cybersecurity stuff.
[34:42] Speaker 3:  I think we should.
[34:44] Speaker 1:  Before end the meeting, we should go to the next question.
[34:46] Speaker 3:  I have, I have an answer for that.
[34:48] Speaker 1:  Okay, yeah.
[34:49] Speaker 3:  So basic, matlab, if suppose we don't find any solution for this in the later stages also, we can always keep a time period or a session timer in which we can just retrieve our previous changes.
[35:04] Speaker 1:  Yeah, yeah, yeah, that also works.
[35:05] Speaker 3:  Yeah, the rollback thing. Okay.
[35:07] Speaker 1:  Yeah, rollback thing.
[35:07] Speaker 3:  And if, and even if after some time limit, the entire patch would be IDed according to different ID. So there would be an entire new session created for that. So I think that would also work.
[35:22] Speaker 1:  Yeah.
[35:23] Speaker 3:  Okay. Question 4.20: What red team or adversarial example should demonstrate that a passing-looking interface cannot bypass a missing required check?
[35:37] Speaker 1:  Next one.
[35:37] Speaker 3:  Passing-looking interface. What a red team or adversarial example should demonstrate? Okay, let me think about this.
[35:44] Speaker 3:  I think I have came across this.
[35:49] Speaker 3:  Proper, proper checkpoint validation scores must be there. Like, not just agent saying we have passed all the test.
[36:00] Speaker 3:  It would pass zero test. I think.
[36:02] Speaker 1:  I guess testing part, I guess.
[36:04] Speaker 3:  User verifying each and every checkpoint.
[36:07] Speaker 1:  This can be the.
[36:08] Speaker 3:  That is an egress process. We can give tests and all, keep tests and all, in case we are looking at this part. If user actually validates the whole thing, then what is the point?
[36:19] Speaker 1:  Yeah.
[36:20] Speaker 3:  Yeah, in last, user can do the approval that, okay, everything is good. We can also add the trust score with this, if required.
[36:29] Speaker 1:  The problem is how we are going to do that. Like, if you are.
[36:33] Speaker 3:  See, something is looking.
[36:34] Speaker 1:  Yeah, something is false positive. So what we can do, we can build constraints around it that, okay, if you, even if you are passing, you have to go through this thing. And if you are, like, passing.
[36:45] Speaker 3:  Actually.
[36:46] Speaker 1:  Yeah, sorry, sorry. You can continue.
[36:48] Speaker 3:  Yeah, okay. You have broken my flow, so you can continue.
[36:52] Speaker 1:  Yeah, yeah. Actually, I guess past few questions are the real-life problem with the agents with their whole ecosystem and LLMs. These are the problem for well-known present agents right now.
[37:09] Speaker 1:  Like, these are the genuine problem which we face every day. So I don't know how we are going to recover that by using those agents only.
[37:19] Speaker 3:  We're looking up at questions, but not knowledge at this instance.
[37:24] Speaker 1:  Yeah.
[37:24] Speaker 3:  I think it is asking, these are known problems. How would your app handle those? So I think the.
[37:31] Speaker 1:  Or we have to fine-tune it in such a way that it can deal with 50% of the problem. Fine-tuning.
[37:39] Speaker 3:  As you address that, that's a real-world problem. So we don't have to address it, or we don't have to think it for now for the stage one development. After 2, 3 months, we can come back to it and whatever the industry-ready solutions over these problems.
[37:53] Speaker 3:  We can just implement those into our product. And if something is not, then we can research.
[37:58] Speaker 3:  That is a part of research, and also our research people will get strong in this domain.
[38:03] Speaker 1:  If the thing's fucked up, basically what we can do, we can say that our project is a scanner which scans the code vulnerability and gives you a confidence score.
[38:13] Speaker 3:  Yeah, reduce the scope itself.
[38:15] Speaker 1:  Yeah. It provides a more broader perspective about your code and everything like that.
[38:23] Speaker 3:  Yeah, much better than SEMGRAP and.
[38:26] Speaker 1:  Yeah, generating a fucked up pair of patches.
[38:28] Speaker 3:  Much better than them, but using them.
[38:33] Speaker 1:  Decreasing confidence score with each patch.
[38:39] Speaker 3:  Decrease patch, better patch.
[38:42] Speaker 1:  Make AI dumber.
[38:46] Speaker 3:  Certify your code base.
[38:48] Speaker 1:  What to do with the credentials? Show it in the JSON file.
[38:53] Speaker 3:  Don't forget to take human approval.
[38:57] Speaker 1:  Same. Okay, I think therefore, okay, done.
[39:01] Speaker 3:  Are we done with this slide?
[39:03] Speaker 1:  Yeah, we're done.
[39:06] Speaker 3:  We're done.
[39:06] Speaker 1:  Last 20 questions.
[39:08] Speaker 3:  Guys, it is our last milestone then.
[39:10] Speaker 1:  Last 20 questions.
[39:11] Speaker 3:  Let me see. We could do it after a half an hour or a one hour.
[39:17] Speaker 1:  I guess this is not necessary for now. What I know.
[39:21] Speaker 3:  Yeah, just one thing.
[39:22] Speaker 1:  Let me just.
[39:23] Speaker 3:  Just do it right now. Only 20 questions are remaining.
[39:26] Speaker 1:  Yeah, yeah. Actually, what you can do, Durvankur, just read the top 5 question and we'll think about what we have to do.
[39:32] Speaker 3:  Actually, there are 20. Okay, wait.
[39:34] Speaker 1:  We'll bunch up the questions and we'll answer it together. No, just read it and just wait.
[39:39] Speaker 3:  Let me, let me. I'll.
[39:41] Speaker 1:  Yeah.
[39:42] Speaker 3:  Skip it accordingly if you want.
[39:44] Speaker 1:  I'll read the summary of these questions.
[39:47] Speaker 3:  Yeah, yeah.
[39:48] Speaker 1:  Yeah, that will be more helpful.
[39:52] Speaker 3:  Just a second.
[39:54] Speaker 1:  This product is very research-heavy.
[39:59] Speaker 3:  Yeah, actually. It requires a lot of research. And if you are going to make it like a whole product, nah, it is going to take at least 4, 5 months of your time.
[40:10] Speaker 3:  Even after using every tool, every fucking tool, you know.
[40:13] Speaker 1:  I think just for understanding what it does, it will take 5 months. Then implementation, and then coding, then getting to the last step of completing the project, this takes almost 1 hour or something if you have to really build something which will be sellable in market.
[40:32] Speaker 3:  Like, actually we have time. We have 4, 5 months to build this. So we'll think.
[40:37] Speaker 3:  Like, we'll try to make it as better as we can. So that.
[40:40] Speaker 1:  We can make something which will survive our demos and a bit sort of a marketplace.
[40:47] Speaker 3:  Not like a normal patch generator which just generate any fucked up thing.
[40:51] Speaker 1:  Yeah.
[40:52] Speaker 3:  Just show something problem.
[40:54] Speaker 1:  After answering these questions, we are very clear that where our project will actually lack. So we are a bit clear. After research, things will get more clear.
[41:06] Speaker 3:  And again, scanning part is going to be the hardest one. Because the result which we are going to get is the base for the actions.
[41:14] Speaker 1:  Yeah, that is the base of our product, nah. Our scanning is the first part.
[41:19] Speaker 3:  And I'm not sure.
[41:20] Speaker 1:  And the very conscious.
[41:21] Speaker 3:  But maybe it's going to happen that we are not going to use SEMGRAP or Trivi, both of any tool.
[41:27] Speaker 1:  Might be.
[41:28] Speaker 3:  Might be, yeah.
[41:29] Speaker 1:  They are not that potential at the free tier.
[41:31] Speaker 3:  Yeah.
[41:31] Speaker 1:  They are not that potential at the free tier. They are not capable of scanning the entire code. Yeah, they are obviously the.
[41:37] Speaker 3:  They can.
[41:38] Speaker 1:  But giving those rules and defining it.
[41:41] Speaker 3:  Actually, actually, I can ask someone who is specifically deal with these parts. So I'll ask.
[41:47] Speaker 1:  Yes, yes, that will be helpful.
[41:49] Speaker 3:  Like, what to exactly do with the scanning part and how can I? Because one thing I know for sure, even big industries like bank system or the bank service providers who make micro services don't make their own scanning tool. They rely on third-party tool and fine-tune it.
[42:07] Speaker 3:  I know this thing. But I don't know how they do that.
[42:14] Speaker 3:  So yeah, we have to ask someone who is, who have the knowledge of niche to be easy.
[42:21] Speaker 1:  We require a lot of domain knowledge.
[42:23] Speaker 3:  I think I will answer these questions on my own. I think there are standard industry standard practices only we will follow. I think then we are done there.
[42:32] Speaker 3:  I will create an artifact which is mentioned at the back of this PDF itself. Create a one build ready document.
[42:39] Speaker 3:  This would be the project PRD. It will contain the entire spec of our project.
[42:44] Speaker 3:  We could always give this to an harness and it would create, launch multiple agents and build this task one by one. The prompt actually divides the task into various subtasks for each agent to follow.
[42:58] Speaker 3:  I think the only thing remaining in our project is fine-tuning this further. And first of all, making a workable demo.
[43:08] Speaker 1:  Yes.
[43:08] Speaker 3:  And we would always fine-tune the problems related to that. Like, for the 9 December demo presentation. I think the PRD of our project is done.
[43:21] Speaker 3:  I'll update you with the.
[43:22] Speaker 1:  Yeah, we're not done actually.
[43:25] Speaker 3:  Harsh, can you mute your mic? I think there is some disturbance at your end. Okay.
[43:32] Speaker 3:  So are we done with this? We are actually done with this.
[43:35] Speaker 1:  Yeah, yeah, yeah. So you guys understood what our project is going to be like, like better than before, right?
[43:43] Speaker 3:  A lot better.
[43:44] Speaker 1:  Yeah.
[43:44] Speaker 3:  We have answered, nah.
[43:45] Speaker 1:  Yeah, a lot better. Very good approach of, like, discussing and speaking in order.
[43:52] Speaker 3:  Yeah. It is better than asking the agent to fix this, fix that.
[43:58] Speaker 1:  Okay, I'll send you the file.
[44:01] Speaker 3:  Good.
[44:02] Speaker 1:  Having meeting with you guys.
[44:04] Speaker 3:  See, no, no. Don't end it. Don't conclude it right now.
[44:08] Speaker 1:  Let me go.
[44:09] Speaker 3:  So actually work on the research paper, which will take a day or something, to actually fine-tune the research paper. And after that, for publishing, it will take another day or something. And before publishing, we have to make sure that everything is right.
[44:25] Speaker 3:  And I have sent the website. Just mute, guys.
[44:29] Speaker 3:  Devan Jett is definitely you.
[44:32] Speaker 1:  I'll leave it.
[44:33] Speaker 3:  Before publishing.
[44:34] Speaker 1:  I'm muted.
[44:35] Speaker 3:  Okay, no problem. Before publishing, I have sent the, what we say, the website, the journal in which we have to publish it. You can find something else if you get something else which is, we are not going with the IEEE because that will take a lot of time and definitely a lot of resource means money also.
[44:55] Speaker 3:  This resource which I have shared, it will take just 1500 rupees. And the format and all is given there.
[45:04] Speaker 3:  I will share it also. And we have to just make the research paper right because before going for, what is the date today?
[45:10] Speaker 3:  6th. So before 8th or before 7th, our research paper thing should be ready because they won't let us stand also if we are not done with the research paper thing.
[45:20] Speaker 3:  So me and, is it resource? Yeah, it is reliable and acceptable also.
[45:28] Speaker 3:  Patel sir has actually told that use some different standard of research paper. But I just confirmed that, okay, it is also reliable and we can rely on that for our thing.
[45:41] Speaker 3:  You can ask or you can read about it. Yeah, Durvankur, right?
[45:45] Speaker 3:  Okay. We'll make the research paper in that format.
[45:50] Speaker 3:  So I want one member of all three remaining to come with me for doing the research paper thing. And then we will put two members over into the development thing.
[46:02] Speaker 3:  And we will search around how Trivi and SEMGRAP will help because that's the first stage. So one member looking after Trivi and SEMGRAP, what they do in our project and whatever their contribution will be.
[46:14] Speaker 3:  And the second member for fine-tuning our frontend. I have made a basic frontend just to showcase I thought that we will require in the reviews.
[46:23] Speaker 3:  So I just made a basic frontend. Obviously, that is not our standard or something.
[46:28] Speaker 3:  Just one person to look into the frontend, one person to look into the SEMGRAP and Trivi. Because frontend is something we can potentially do individually also after knowing all the things.
[46:39] Speaker 3:  So refer this document definitely. I want one person to come with me for the research paper stuff.
[46:45] Speaker 3:  It will hardly take a few minutes. First, the first and most important thing is we have to remove the, what we say, plagiarism.
[46:54] Speaker 3:  Take it at least, minimize it to 10 something. And then we'll go to the publishing and that part.
[47:00] Speaker 3:  So who is ready for the publication thing? Because I know that everyone will not be doing the documentation part.
[47:08] Speaker 3:  So I thought that I think Claude is good for. Yeah, so who has Claude?
[47:13] Speaker 3:  Devash, I guess you have Claude. So we'll take.
[47:15] Speaker 1:  Actually, my subscription ended on 18th of.
[47:19] Speaker 3:  Yeah. Any other thing, any other possible thing we can do?
[47:25] Speaker 1:  I'll check if codex hai mere pe, lekin okay, I can use it.
[47:31] Speaker 3:  It will not take a lot of time. Documentation, once the documentation part is done, our entry in the room actually is safe. We can enter the room.
[47:39] Speaker 3:  Then afterwards, it is all presentation and development part. So Durvankur, yeah.
[47:45] Speaker 3:  Durvankur, so we both will look into that. Devansh, I think you are good with the frontend thing.
[47:50] Speaker 3:  So just be, Devansh, if you have something to speak, you can interrupt me. So I'm just.
[47:58] Speaker 1:  One thing.
[47:59] Speaker 3:  Splitting responsibilities. Yeah.
[48:02] Speaker 1:  One thing. How are we going to build the demo? Like, when are we going to start?
[48:07] Speaker 1:  Like, what models, what providers are we using? Because I think a proper harnessing must be followed because we are going to develop it over the course of a month.
[48:19] Speaker 1:  I think we should build on that premise itself. So I think some research would be required to know what we are going to build, like how we are going to build it.
[48:31] Speaker 3:  Yeah. So what is your provision for that? Just give me a sort of plan.
[48:37] Speaker 1:  Yeah. So you remember what I used to do, like that human layer wala thing?
[48:41] Speaker 3:  Yeah, yeah, yeah, yeah. I remember. Human, yeah, that thing.
[48:45] Speaker 1:  So I want to, I think I'll stop the meeting. I'll take a year and then we'll.
[48:50] Speaker 3:  Just.