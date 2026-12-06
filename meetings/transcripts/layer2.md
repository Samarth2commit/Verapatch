# Dashboard Prioritization and Triage UI

## Summary
### Flow Summary
Layer 2 (user journey and UI) answers for Verra patch converged on priority-labeled findings, a guided parent/child fix workflow, staged fix progress, confidence-based human review, and one connected page for the end-to-end flow.

### Dashboard and Triage (Block A)
- Dashboard after onboarding should help developers instantly see the most critical findings: priority labels, severity, and visual cues that flag what needs immediate action.
    - Durvankur Chavan initially framed it as repo access then vulnerability discovery; Samarth Bhosale refocused it on prioritization
- For demos, recent findings deserve the most attention, then priority-based findings and remediation progress; metrics also help.
- Each Semgrep or Trivy finding should show its own entry with the details below.
    - Vulnerability name, severity, scanner source (Semgrep or Trivy)
    - Affected files and dependencies, risk description and risk factor
    - Suggested remediation and appropriate actions
- Samarth Bhosale proposed a guided workflow linking parent and child errors, so developers fix in the right order (bottom-up or top-down) depending on the vulnerability.
- Triage (reviewing static analysis alerts and assigning resolution status) should sort findings by priority, show affected repositories, and show a patch example not hardcoded to the sample; HARSH BODKHE added user filtering and selection.
- Durvankur Chavan considered marking sample data in the UI mostly unnecessary since it is rare; suggested a demo/sandbox mode with an indicator, e.g. in the left corner.

### Finding Details and Remediation (Block B)
- An LLM-generated description should explain each vulnerability (severity, why it matters, what it can lead to, risk factors), with links to raw scanner output for deeper review.
- Repo branch/revision, affected code, scanner, severity and uncertainties are all needed; Durvankur Chavan suggested splitting them into tabs, details left for design.
- After 'propose fix', Durvankur Chavan proposed a staged progress bar, then a code diff, then a PR button once changes are accepted.
    - Stages: collecting context, generating patch, testing, code diffing, making the PR
    - Samarth Bhosale: show explanatory text instead of a plain loader; avoid exposing 'calling ChatGPT' and handle service failures gently
- HARSH BODKHE suggested a rescan option after each fix or batch of 3 to 4 fixes; Samarth Bhosale suggested letting developers comment on a patch so the LLM regenerates it before a PR.
- Remediation screen should show the newest candidate first, with earlier failed attempts as short summaries in a history tab.
    - Example: attempt 1 build failed, attempt 2 tests passed but security scan failed, attempt 3 all checks passed
- Diff view should show root cause, why changes were made, any codebase metric improvements, and a validating explanation; Samarth Bhosale floated developer-level personalized explanations as a later feature.

### Validation, Failure and Review (Block C)
- Build, test, Semgrep and Trivy check results should be color-coded, e.g. green for passed, red for failed.
- Retry option suggested by HARSH BODKHE was set aside: Durvankur Chavan argued an unavailable service is likely down for a long time.
- For false positives or unsafe patches, the AI should show a confidence level and request human review below a threshold (Samarth Bhosale suggested 50% to 70%).
- PR preview should include description, diff, risk factor, proposed changes and trust level, shown as a short summary with tabs or nav buttons instead of everything at once.
- Review uses approve, reject and request changes buttons with a comment box, tied to the specific patch so the agent does not repeat work on approved patches.

### Usability and Design (Block D)
- Primary nav: findings, remediation, PR; policies and audits could move to a secondary menu. Samarth Bhosale noted the full component list still needs understanding.
- Durvankur Chavan proposed a top-right status label on patches (e.g. unapproved patch) that changes to approved PR after preparing the PR, usable in demo mode.
- Empty, loading, permission denied and error screens should briefly explain what happened and prompt the first-time user to the next stage.
- Accessibility ideas: higher contrast, custom themes, and minimal on-screen text.
- Progress could use a segmented circular loader or a timeline view showing each completed step, so users need not refresh.

### Next Steps
- (Durvankur Chavan) Start going through the Layer 3 questions, until 7:00 PM

### Decisions Made
- If a required scan is unavailable, Prepare PR is grayed out with a message that services are unavailable
- The end-to-end demo flow runs on one connected page, not a separate page per step

## Transcript
[00:03] Durvankur Chavan: Uh.
[00:06] Durvankur Chavan:  I can start.
[00:09] Samarth Bhosale:  Okay.
[00:11] Durvankur Chavan:  Uh, yeah, he can go ahead now.
[00:14] Samarth Bhosale:  Yeah, start with the questions.
[00:16] Durvankur Chavan:  Okay, question: Layer 2 user journey and UI. Uh, block A: dashboard and triage. Question 2.1: When a developer first opens Verra patch, what decision should the dashboard help them make immediately?
[00:30] Durvankur Chavan:  I think, uh, it should initially ask for the repository access. After that, it would find the, uh, find the vulnerabilities.
[00:42] Durvankur Chavan:  Uh, if the user points, uh, types it in the prompt, it might search that, that part of the project and, uh, and show the probable patch.
[00:59] Samarth Bhosale:  Okay. Yeah, this is actually, uh, regarding how priority you're giving to whichever the findings are. So I think the question is around that, that how you're labeling the finding, uh, on what priority we're labeling it, and how we're generating the alert that, yeah, this is a very vulnerable thing and we have to, uh, take immediate action.
[01:20] Samarth Bhosale:  So this is around that, that how we're showcasing what is very important to the user while he opens our app or product, what is Verra patch. So this is around that, rather than just giving the signing and all.
[01:37] Samarth Bhosale:  This is about the dashboard. This is about the interface after the sign-in and after the onboarding stuff which we're doing, of the GitHub and repositories and all.
[01:45] Samarth Bhosale:  So this is about that, and it is majorly about, uh, how quickly he will understand the thing and how quickly he has to make decisions. Uh, what immediately he does after seeing the dashboard.
[01:58] Samarth Bhosale:  It is about that. So, uh, like, sort of solution for this is how we're giving the priority for our findings, how we're labeling it, how we're showing it graphically on the dashboard to, uh, make the user, uh, catch his attention into the, that thing.
[02:14] Samarth Bhosale:  And, uh, just, uh, giving a flow, a quick flow for some button or something, uh, giving a quick flow for what and where the exact finding is and how to, uh, mitigate the risk or, uh, we can provide a patch and stuff like that. So that is a, uh, later part, I think.
[02:30] Samarth Bhosale:  But, uh, for now, how we can showcase the exact finding and the priority associated with that finding. It is about that.
[02:39] Durvankur Chavan:  Okay. Harsh, you have something to add?
[02:46] Durvankur Chavan:  Okay, moving forward. Question 2.2: The prototype includes dashboard metrics, recent findings, activity, and a pipeline.
[02:55] Durvankur Chavan:  Which of these deserve the most attention in a demo?
[03:01] Durvankur Chavan:  Uh, I think, uh, recent findings would, uh, get the most attention. After that, the remediation progress.
[03:13] Durvankur Chavan:  Uh.
[03:14] Samarth Bhosale:  Yeah, this thing also goes there only. Like, recent findings definitely, and, uh, the priority-based findings, whatever the, is the most prioritized. Uh, what should be prioritized.
[03:25] Samarth Bhosale:  So it is around that only. And even the metrics also, the metrics also helps.
[03:31] Durvankur Chavan:  Yeah. Uh, just a second, I'll be here. You can continue the next question.
[03:37] Durvankur Chavan:  Two minutes.
[03:39] Samarth Bhosale:  Yes. Uh, sir, are you speaking something or your mic is off? Okay.
[03:45] Samarth Bhosale:  Uh, let's move to the next question.
[03:46] Speaker 3:  I was going to—
[03:47] HARSH BODKHE:  Sorry, I was busy somewhere.
[03:48] Samarth Bhosale:  Yeah, okay. No problem. What should the finding list, uh, list show for every SendGrip or Trivy item so someone can choose what to work on?
[04:03] Samarth Bhosale:  Ah, so okay. So this is around, uh, what should the SendGrip and Trivy should show.
[04:08] Samarth Bhosale:  So this is around, uh, how the, this is the, okay, I think Harsh can explain this better because he has had made understood what SendGrip and Trivy actually finds. So carry on, Harsh.
[04:20] HARSH BODKHE:  Finding the, like, uh, in our, like, dashboard, uh, SendGrip and Trivy items should show, like, vulnerabilities, names, severity, and the scanner source, like if it scanned from SendGrip or Trivy. Affected files and dependencies, uh, or risk description, uh, risk factor.
[04:40] Speaker 3:  Banquet.
[04:41] HARSH BODKHE:  Severity, no. It should be mentioned in our dashboard.
[04:49] Durvankur Chavan:  I guess, uh.
[04:49] HARSH BODKHE:  And also the remediation and, uh, appropriate actions should we take.
[04:56] Samarth Bhosale:  Finding list show for each SendGrip or Trivy. For each. Okay.
[05:01] Samarth Bhosale:  Uh, when we're considering Trivy as, uh, addressing the dependencies or stuff, so we're not very particular about dependencies. So, uh, we should be addressing it, uh, in a particular manner.
[05:12] Samarth Bhosale:  So that should be something. Because they are, uh, like, explicitly saying for each.
[05:17] Samarth Bhosale:  Because that could be generalized. So what for each.
[05:21] Samarth Bhosale:  That is the question, I guess. So I can show it.
[05:24] HARSH BODKHE:  So I think the each means the each error or the each vulnerability.
[05:29] Samarth Bhosale:  Yeah. So each vulnerability should be labeled differently.
[05:33] HARSH BODKHE:  So our dashboard should contain each information about that specific vulnerability, about its risk, uh, remediation factor, or, like, its name, severity, risk factor, and appropriate remediation.
[05:53] Samarth Bhosale:  So we can also provide a workflow. Like, uh, okay, this is your, uh, exact, yeah, according to that, this is your parent error, then this is your child error. So we have to fix the, uh, there can be any approach, bottom-to-top approach or top-to-bottom approach, according to the vulnerability.
[06:09] Samarth Bhosale:  So we can guide him through the workflow. Like, uh, if it is a child to parent, so, uh, first we have to address this vulnerability.
[06:17] Samarth Bhosale:  So, uh, we'll go from here. So we'll design an overall workflow for the user so he, uh, whoever the developer is, it gets easy for him to understand the thing and whatever patches are being made and the, uh, the thing becomes simpler and smoother.
[06:35] Samarth Bhosale:  This question is around, like, after getting the SendGrip and Trivy inputs, uh, how can the developer actually choose what to work on after that. So for making that procedure very easy, uh, we can, uh, develop a workflow around it.
[06:48] Samarth Bhosale:  That, okay, this is the parent error, we have to solve this, then we'll solve the child error. So whatever the, uh, formula for solving the entire error is.
[06:57] Samarth Bhosale:  So that is the thing, I guess.
[07:02] Samarth Bhosale:  Should try to. Yeah, anything else, Durvankur?
[07:07] Durvankur Chavan:  Uh, I guess, uh, I think, uh, you guys summarized it perfectly.
[07:14] Samarth Bhosale:  Yeah. No, yeah, just narrate the next question. I'm writing it down.
[07:18] Durvankur Chavan:  Okay. Question 2.4: The current source links triage findings to one sample remediation. Where should that action lead in the intended experience?
[07:30] Durvankur Chavan:  Hmm. Where should the triage findings lead?
[07:38] Durvankur Chavan:  Okay.
[07:41] Samarth Bhosale:  Uh, this is, I guess, the same thing. The parent to child and the child to parent stuff. So how the workflow we have designed to, uh, showcase, like, not showcase, but, uh, smooth the experience for the user.
[07:53] Durvankur Chavan:  Yeah.
[07:53] Samarth Bhosale:  I guess it is around that only.
[07:55] Durvankur Chavan:  It should, uh, arrange the findings on basis of priority. Uh, and it should also show which repositories are affected. And it should, uh, show us a patch example without hardcoding it directly to the, uh, uh, hardcoding it directly to the sample.
[08:19] Durvankur Chavan:  Uh, also, triage findings is what, uh, do you know what triage findings mean?
[08:29] Samarth Bhosale:  Triage finding, actually, we have a button on our dashboard related to triage finding. It might be something like, we're using multiple scanners and we're getting some findings. It can be around that.
[08:39] Samarth Bhosale:  There is a button in our dashboard related to triage finding. Um, I, I just would add that to the whole thing.
[08:47] Durvankur Chavan:  Initial assessment used in emergency medicine to sort. Uh, okay.
[08:53] Samarth Bhosale:  Hmm, yeah.
[08:54] Durvankur Chavan:  Triage findings means, uh, generally refers to one of two systems depending on whether you are working in emergency.
[09:04] Samarth Bhosale:  Hmm.
[09:05] Durvankur Chavan:  What the fuck.
[09:07] Samarth Bhosale:  Actually, actually.
[09:12] Durvankur Chavan:  Reviewing static analysis alert.
[09:14] Samarth Bhosale:  Hmm.
[09:15] Durvankur Chavan:  And assigning them a resolution status. Is what triage in code means.
[09:24] Samarth Bhosale:  So after the analysis, where should the experience of the developer should be leaded. So, yeah, this could be around, yeah, this could be also around that if there is a high priority risk or something. Uh, for mitigating that, we have to go through a, uh, low priority thing.
[09:39] Samarth Bhosale:  Then we, uh, will, uh, basically propagate to the high priority. So, yeah, the, this is around the workflow of whatever the, uh, developer will get.
[09:50] HARSH BODKHE:  Mm-hmm. The developer can filter and select the vulnerabilities he wants to solve first.
[09:55] Durvankur Chavan:  Yeah.
[09:56] Samarth Bhosale:  Yeah.
[09:58] Durvankur Chavan:  Okay. Question 2.5: How should the UI make it obvious when counts, pipeline health, or findings are sample data instead of live result? I mean, uh, if we're training it on sample data, it should, uh, we are training it for one instance and not, uh, entirely.
[10:20] Durvankur Chavan:  So difference, uh, hardcoding any differentiator, uh, is, I guess, redundant. Because we are not gonna always train, uh, vulnerabilities on sample data.
[10:33] Durvankur Chavan:  Uh, it would be, uh, once in a blue moon type of situation. So I think it is not necessary for, to make changes in the UI.
[10:42] Durvankur Chavan:  Uh, we could make, uh, a button, uh, stating that it is a train, it is a samples, uh, it is a vulnerability is find found on sample data. Apart from that, I don't think anything is necessary.
[11:00] Durvankur Chavan:  Uh, we could also add a demo mode, uh, demo mode in, uh, sandbox environment so that we know we are just, uh, trying the sampling and not actually, uh, applying patches on real data.
[11:19] Samarth Bhosale:  What are the UI changes around it? Would, uh, so you give a button or something.
[11:24] Durvankur Chavan:  Uh, yeah, we could always, uh, give a signal button, signaling button which shows us we are in the demo mode or something like that. Uh, in the left-hand corner or something.
[11:37] Durvankur Chavan:  Uh, some of these questions do not lead a lot of discussions. We could just move forward.
[11:41] Samarth Bhosale:  Yeah, yeah, yeah. We'll understand it later.
[11:44] Durvankur Chavan:  Okay. Block B.
[11:46] HARSH BODKHE:  Just move forward.
[11:47] Durvankur Chavan:  Yeah. Block B, finding details and remediation. Question 2.6: On finding details screen, uh, which evidence explains the risk without forcing a developer to read raw scanner output?
[12:00] Durvankur Chavan:  Okay. On finding details screen.
[12:03] HARSH BODKHE:  I think our LLM can, like, uh, describe our each vulnerability. Like, uh, its severity, why it matters.
[12:10] Samarth Bhosale:  Yeah, like.
[12:11] HARSH BODKHE:  What it can lead to.
[12:12] Samarth Bhosale:  It can label the.
[12:13] HARSH BODKHE:  Yeah, what are the risk factors. So developer don't need to, like, open each code and that, uh, scanner description given by our scanners. You can just read a description.
[12:23] HARSH BODKHE:  You will get, get an idea about the, uh, rough idea about the vulnerability.
[12:29] Durvankur Chavan:  Yeah.
[12:29] Samarth Bhosale:  Move to the next question. Uh, everybody knows that what we have to do. We can, uh, label the risk, uh, risk factor of that exact vulnerability.
[12:37] Durvankur Chavan:  Yeah, it could.
[12:38] Samarth Bhosale:  That is the, uh, yeah, yeah.
[12:40] Durvankur Chavan:  It could just, uh, describe what the problem is about and provide the links to read the raw file as well if we want to, uh, look at, look further into it. Yeah.
[12:50] Samarth Bhosale:  Yeah.
[12:51] Durvankur Chavan:  Okay. Question 2.7: How should the screen show the repository branch or revision affected code, scanner, severity, and known uncertainties? I think, uh.
[13:02] Samarth Bhosale:  The UI part.
[13:03] Durvankur Chavan:  Yeah, it's all the UI part. Uh, show the repository branch or revision affected code, scanner, severity, and known, uh, known uncertainty.
[13:14] Samarth Bhosale:  Hmm.
[13:17] Samarth Bhosale:  We can figure out it while designing.
[13:19] Durvankur Chavan:  Hmm. I think all of these are, um, must, but, uh, we could always, uh, segregate this, uh, in tabs. Uh, so that we could see them one at a time.
[13:34] Durvankur Chavan:  Yeah. Okay.
[13:36] Durvankur Chavan:  Question. Moving forward.
[13:38] Durvankur Chavan:  Harsh, do you have anything to add?
[13:40] Samarth Bhosale:  No, no, nothing. Yeah, I think we can figure out it later.
[13:44] Durvankur Chavan:  Okay. Question 2.8: What should happen after developer chooses proposed fix, and how should the interface explain each stage? Hmm.
[13:55] Samarth Bhosale:  Yeah, so we can, uh, give, like, the, rather than adding the loading screen, we can guide him with some text related to what the LLM is actually doing with it. And rather, we shouldn't, uh, also add, like, calling ChatGPT and stuff. If the service fails, uh, we have to add something, uh, related to, uh, not, uh, like, demotivating the, uh, developer with hand, actually.
[14:17] Samarth Bhosale:  So that is the thing.
[14:20] Durvankur Chavan:  I think after, uh, the developer clicks propose a fix, uh, we could turn the workspace, uh, into a loading bar, uh, through the five or six, uh, stages that we will define. Like, uh, collecting context and, uh, uh, maybe generating patch or waiting for a patch, then testing, uh, then, I guess, uh, code diffing, uh, arranging the code, uh, in both the diffs. Also making the PR.
[14:53] Durvankur Chavan:  And after the bar has completed loading, it could show us the difference, uh, between the previous code and the, uh, proposed changes. And the PR could be the next, uh, next button if those changes have been accepted.
[15:10] Durvankur Chavan:  I think this would be the, uh.
[15:13] Samarth Bhosale:  The optimal approach.
[15:14] Durvankur Chavan:  Yeah.
[15:16] HARSH BODKHE:  I think there should be also one option of rescan after each fix. So developer can, like, rescan whole code after each case, uh, each, uh, fix. And, and he can also, like, uh, like, uh, should, like, he will fix through vulnerabilities, like, three to four, and then rescan it.
[15:37] Samarth Bhosale:  Okay. He's, uh, he's talking about the flexibility. So we can, um, add some comments and all if we are not, uh, satisfied with the code.
[15:44] Samarth Bhosale:  Uh, if we have got the patch and we are not satisfied, so we can add some comment that, okay, change just this thing over here. And the LLM will work again and, uh, give another solution.
[15:53] Samarth Bhosale:  And if it is okay with, uh, the developer is okay with that, then we'll raise the PR.
[15:58] Durvankur Chavan:  Yeah.
[16:01] Durvankur Chavan:  Okay. Uh, question 2.9: How should the remediation screen compare an earlier failed attempt with a new candidate without overwhelming the user?
[16:14] Durvankur Chavan:  Okay. How should the remediation screen compare an earlier failed attempt with a new?
[16:25] Samarth Bhosale:  Abeyar XP.
[16:42] Durvankur Chavan:  I mean, it should always show, uh, the newest candidate first and mention, uh, uh, history of failed, uh, failed attempts maybe.
[16:59] Samarth Bhosale:  Yeah. In what case, uh, developer gets overwhelmed after seeing what he will be confused.
[17:08] HARSH BODKHE:  How will he know that my fix, like, uh, which attempt was, like, right and which is not? Consider like a three attempts. So attempt one, we can show, like, uh, build failed.
[17:18] Durvankur Chavan:  Hmm.
[17:19] HARSH BODKHE:  Or attempt two, we can show, like, the test, uh, is passed, but security scan failed.
[17:25] Durvankur Chavan:  Hmm.
[17:25] HARSH BODKHE:  In attempt three, we can show, like, all, uh, required checks are passed, so we are good to go.
[17:31] Durvankur Chavan:  Yeah. It should always show the new one first. And, uh, like you said, the first two can be, like, a short, uh, summary, uh, in the history tab, uh, like, uh, sort of thing.
[17:43] Durvankur Chavan:  So even if he wants to check the previous failed attempts, he can go and check those.
[17:50] Samarth Bhosale:  Yeah, that is what I think.
[17:55] Samarth Bhosale:  We can move to the next one if nothing else to be added.
[17:59] Durvankur Chavan:  Hmm.
[18:01] Durvankur Chavan:  Question 2.10: What should the diff view show alongside the AI explanation so a reviewer can understand why the proposed change may help?
[18:15] Durvankur Chavan:  Okay. It could show the root cause why the, uh, uh, vulnerability took place maybe.
[18:23] Durvankur Chavan:  Also, it could explain, uh, why the changes have been made. Comparing those tools.
[18:31] Durvankur Chavan:  Uh, also, uh, it could, if the code is improving some metrics in our codebase, it could also show that. Yeah.
[18:42] Samarth Bhosale:  Yeah, it can give a validating message regarding why the change is really helpful. A description, so sort of a thing. So the developer will read it and understand it overall.
[18:52] Samarth Bhosale:  If, like, uh, as per the level of the developer, the LLM will be trained accordingly. So, like, for now, it won't be.
[18:59] Samarth Bhosale:  But, uh, once the, the thing understands the technical things and all, so the description will be more technical as per the personalized, uh, description for the specific developer at a specific level. That is the further part, actually.
[19:15] Durvankur Chavan:  Yeah.
[19:17] Samarth Bhosale:  So we're done with this, I guess.
[19:18] Durvankur Chavan:  Uh, no, no, no, no. Uh, there are more questions.
[19:21] Samarth Bhosale:  Uh, no, obviously with this block or something. User journey. Uh, yeah, next block.
[19:27] Durvankur Chavan:  Uh, block C, validation failure and review. Uh, question 2.11: How should build test, uh, semgrab and trivia result appear when a check passed/failed in running, or is it unavailable? Okay.
[19:44] Durvankur Chavan:  The question seems quite confusing, but, uh, uh, okay.
[19:54] Durvankur Chavan:  Uh, we could always color code those, uh, uh, color code those results. Like, if it is passed, show it in green.
[20:04] Durvankur Chavan:  Uh, red if failed.
[20:06] Samarth Bhosale:  Yeah, it is around labeling.
[20:08] Durvankur Chavan:  Yeah.
[20:09] Samarth Bhosale:  See, the user journey and the UI, right? It is the UI part.
[20:13] Durvankur Chavan:  Mm-hmm. Yeah, the player is considered of UI only.
[20:17] Samarth Bhosale:  So these are actually very good questions when we are targeting the UI. So it is, like, it is addressing a lot of things. Like, user should be overwhelmed, shouldn't be overwhelmed, or he shouldn't get bored or something.
[20:28] Samarth Bhosale:  And we should, uh, give the text which are actually valuable. Like, also the description after the diff is, uh, after the, uh, visualize the diff for him and stuff like that.
[20:38] Samarth Bhosale:  So yeah, it is really good part, but not something we have to, uh, break our minds over here now.
[20:44] Durvankur Chavan:  Yeah. Okay. Question 2.12: If a required scan is unavailable, what should replace an embedded repair PR action, and what next step should be offered?
[20:58] Durvankur Chavan:  Hmm.
[21:02] Durvankur Chavan:  If the required scan is unavailable, what should replace an enabled repair PR action, and what next step should be offered? I guess, uh, we could always provide a disable PR, uh, option if the prepare PR option does not work.
[21:22] Durvankur Chavan:  So it is asking if the user clicks, uh, prepare PR, and what if the scan is unavailable due to some service errors, what should that button be replaced with? So I was suggesting it should replace it with, uh, maybe disable PR.
[21:36] Durvankur Chavan:  Uh, also show us a warning that, uh, the scan is not available. Uh, uh.
[21:43] Samarth Bhosale:  There will be a toaster regarding that, okay, this is not available, and we can disable or whatever the, whatever you suggested.
[21:50] Durvankur Chavan:  Yeah, we could always gray, uh, gray color, uh, uh, gray the, uh, gray that box.
[21:58] Samarth Bhosale:  Yeah, it is.
[21:59] Durvankur Chavan:  Gray that box, yeah.
[22:00] Samarth Bhosale:  For not clickable, like that.
[22:02] Durvankur Chavan:  Yeah, yeah, yeah.
[22:04] HARSH BODKHE:  Yeah, I agree with that disable button. And also we can add, like, uh, retry the scan.
[22:10] Durvankur Chavan:  Yeah. No, if the service is unavailable, it would be for a long time. So I think, uh, it should check the services.
[22:18] Durvankur Chavan:  And if it is not available, uh, it could, uh, state after prepare PR, uh, it should grayscale the prepare PR, uh, button and state that the services are not available. Maybe like that we could do.
[22:32] Samarth Bhosale:  Yeah, I can go with that.
[22:34] Durvankur Chavan:  Okay. Question 2.13: What should the user see when an issue is a false positive, the AI cannot propose a safe patch, or no fixed dependency version is known? Okay.
[22:49] Durvankur Chavan:  False positive. So actually it is not good, but the answer is positive.
[22:58] Durvankur Chavan:  Hmm. I think it could escalate it to a human if it cannot generate a, uh, good PR.
[23:05] Durvankur Chavan:  Um, I think manually, uh, manually, uh, manual intervention is needed, uh, here.
[23:14] Samarth Bhosale:  Yeah, at this point.
[23:15] HARSH BODKHE:  You can describe it transparently.
[23:17] Samarth Bhosale:  Hmm. Uh, actually the AI doesn't describe it very transparently because it has given that patch, right? So, uh, we can, uh, do something.
[23:26] Samarth Bhosale:  Like, if the, uh, what we say, if the trustworthy rate of the PR from the AI side only is not good. So we can just mark it that wise that, okay, uh, I've given the PR, uh, I've given the patch, but, uh, uh, it is a more required thing for you to actually, uh, see the overall thing and review it accordingly.
[23:45] Samarth Bhosale:  So all patches are not, yeah, all patches are not that wise that if the trustworthy level is 100%. So there's no need.
[23:50] Samarth Bhosale:  But if there is some specific cases and that, uh, uh, case will require that, okay, I know I, the AI will say that I need a human intervention.
[24:00] Durvankur Chavan:  Hmm. Yeah, it could always show the confidence level in metrics or something, uh, based on the previous processes which it, uh, did or did not approve. So if, uh, one of the services failed while generating the patch, it could say that I have generated the patch, but, uh, I'm not, uh, 100% sure upon this.
[24:18] Durvankur Chavan:  Uh, maybe you could, uh, if you want to, you could check. So I have a little confidence in this patch.
[24:22] Durvankur Chavan:  So I would also check, uh, the user would also check, uh, if the confidence is quite low.
[24:27] Samarth Bhosale:  Yeah, we can set a bar. Like, if it is less than 50% or whatever the bar is, 60, 70. So if it is less than that, then we require a specifically, uh, a human intervention in that.
[24:39] Durvankur Chavan:  Yeah.
[24:40] Samarth Bhosale:  Okay. Anything to add?
[24:42] Durvankur Chavan:  Okay.
[24:47] Durvankur Chavan:  Okay. Question, uh, 2.14: Uh, what information should a PR preview contain before the user opens it in the actual source control provider?
[25:06] Samarth Bhosale:  Uh, the trustworthy level?
[25:08] Durvankur Chavan:  Hmm.
[25:10] Samarth Bhosale:  Whatever the thing is, whatever we call it.
[25:12] Durvankur Chavan:  I think everything, everything should, uh, be contained in the preview.
[25:17] HARSH BODKHE:  Exactly, everything. Description.
[25:19] Samarth Bhosale:  Yeah, the code and all.
[25:20] HARSH BODKHE:  The diff.
[25:22] Samarth Bhosale:  Yeah, the diff, basically.
[25:24] HARSH BODKHE:  The diff variety, risk factor.
[25:28] Samarth Bhosale:  But actually.
[25:28] HARSH BODKHE:  Proposed changes.
[25:29] Samarth Bhosale:  It doesn't be overwhelmed, right? We are showing everything.
[25:32] Durvankur Chavan:  Uh, like, not one, uh, everything at once. Like, one at a time. Like.
[25:37] Samarth Bhosale:  Hmm.
[25:38] Durvankur Chavan:  Tabs, it could.
[25:39] HARSH BODKHE:  We can just, like, like, keep a small summary up there. And in a one click, we can see a whole dashboard of that, uh, PR.
[25:47] Durvankur Chavan:  Hmm.
[25:47] HARSH BODKHE:  Or the description of the PR.
[25:49] Samarth Bhosale:  Yeah, we can add the clickable buttons, like, uh, when we open the environment or some properties of that. So we get, uh, various tabs or buttons aligned over, uh, there in the above, uh, nav bar, right? So if.
[26:00] HARSH BODKHE:  Exactly.
[26:01] Samarth Bhosale:  He has to access the dependencies, he will access that. If he wants to access the diff, so he can go there, click there, and access that. And if, uh, trustworthy rate or something, so he will go there and access that.
[26:11] Samarth Bhosale:  So, uh, he gets, uh, uh, choice rather than showing everything at once.
[26:16] Durvankur Chavan:  Hmm.
[26:17] Samarth Bhosale:  Yeah, that can be the solution.
[26:19] Durvankur Chavan:  Okay. Question 2.15: How should a person approve, reject, or request changes while keeping that action distinct from the AI proposed?
[26:31] HARSH BODKHE:  Like, we can keep buttons, like, approve, reject.
[26:34] Durvankur Chavan:  Uh, yeah.
[26:36] HARSH BODKHE:  Or request changes.
[26:39] Samarth Bhosale:  They've answered the question only.
[26:42] Durvankur Chavan:  Hmm.
[26:43] Samarth Bhosale:  We have three buttons: approve, reject, or request for changes. So we can describe, we can add a message box and put box that, okay, I want these changes. You have done a good job, but, uh, this thing actually sucks.
[26:54] Samarth Bhosale:  So that wise we can change it.
[26:56] Durvankur Chavan:  Yeah.
[26:58] Samarth Bhosale:  Yeah.
[26:58] Durvankur Chavan:  I think it should also, uh, if the, if the user clicked the approve, reject, or request changes button, it should also, uh, mention for which PR it is, uh, which patch it is accepted or, uh, rejected. So, uh, we could always, uh.
[27:16] Samarth Bhosale:  Yeah, for multiple patches, this can work. Yeah, definitely.
[27:19] Durvankur Chavan:  Yeah. So it does not get repeated. Like, the agent does not keep repeating on the same patch again and again after approval.
[27:27] Samarth Bhosale:  Yeah, yeah, yeah.
[27:28] Durvankur Chavan:  Okay. Block D, usability and design decisions. Ques- uh, question 2.16: Which prototype sections should remain in the primary navigation and which could move into a secondary menu until needed?
[27:45] Durvankur Chavan:  Okay. I think findings, remediation, and PR must remain in the primary.
[27:53] Durvankur Chavan:  Uh.
[27:54] HARSH BODKHE:  And policies and audits, like, things can move into secondary.
[28:00] Durvankur Chavan:  Uh, yeah. Maybe. Yeah, like, uh, uh.
[28:06] Samarth Bhosale:  Just understanding all the components, we can, uh, make it the answer more clear. We don't have, uh, the about all the components. So we can figure it out that, uh, when, when us, when us, like, developers, uh, come to see the dashboard.
[28:20] Samarth Bhosale:  So what we are very, uh, meaningly requiring in the dashboard. So we just want the, whatever the vulnerabilities we have scanned, whatever the, uh, priority of that vulnerability, and whatever the things around that.
[28:34] Samarth Bhosale:  The rest we can, uh, figure out in the journey, like, whatever the components are. So we'll hide a few and we'll show a few on the dashboard as it is.
[28:42] Durvankur Chavan:  Yeah. Okay, moving. Question 2.17: How should the UI distinguish a genuine approved PR from an illustrative preview state in demo mode?
[28:56] Durvankur Chavan:  Hmm.
[29:02] Samarth Bhosale:  Yeah, I can't understand the question. Somebody can elaborate the question for me.
[29:05] Durvankur Chavan:  Uh, it, uh, it is a UI question now. Like, how would the UI distinguish, uh, approved PR, uh, or a demo PR, like, something like that? Uh, how should it, uh, show the status of the generated patch if it is an approved PR?
[29:25] Durvankur Chavan:  The demo one, or it is, uh, human approved, something like that. So I think it should contain a label of these things, uh, on the top right side of the patch, uh, which shows the status, like, unapproved patch or something.
[29:41] Durvankur Chavan:  Then if you click, uh, approve this PR, uh, if you click prepare PR, then the patch get converted into approved PR, uh, something like that.
[29:54] Samarth Bhosale:  This could be used in demo mode.
[30:04] Durvankur Chavan:  Okay.
[30:07] Durvankur Chavan:  Uh, do you have, uh, did you guys understood, or should I explain?
[30:13] Samarth Bhosale:  No, if it, uh, see, you have understood it. I have some problems. Uh, if it is really, uh, like, really important to, uh, give the time over here, then we should.
[30:22] Samarth Bhosale:  Or if we can understand it, or the, uh, who will, will, will develop the UI because this is the design thing. So we'll be developing, uh, the design, uh.
[30:31] HARSH BODKHE:  Let me make sure we can move forward.
[30:33] Durvankur Chavan:  Yeah.
[30:36] Durvankur Chavan:  Okay. Question 2.18: Uh, what should empty loading, uh, comma, permission denied, and connection error screens tell a first-time user to do next?
[30:56] Durvankur Chavan:  Okay, it should, um.
[31:01] Samarth Bhosale:  Uh, it, it will be wait or, uh, just fall back. That are the two states possible, I guess.
[31:08] Durvankur Chavan:  Hmm. Let me think about it. What should empty loading, permission denied, and connection error screens tell a first-time user to do next?
[31:18] Durvankur Chavan:  Uh, I think it could prompt us to the next stage, uh, like clicking next would begin the next stage in the development process. Uh, uh, also each state could explain in short, uh, like, we did this, this, this under the process, uh, after completion, and ask the user to, uh, proceed to the next stage.
[31:45] Durvankur Chavan:  So the first-time user would not be left out, uh, confused.
[31:58] Samarth Bhosale:  Yeah, might be.
[32:00] Durvankur Chavan:  Yeah. Okay. Question 2.19: How will the interface remain usable with keyboard navigation, smaller screen, readable contrast, and status labels beyond color?
[32:16] Durvankur Chavan:  Okay. Uh, we could always support, uh, visible, uh, visibili- visibility, like, uh, having higher contrast.
[32:31] Durvankur Chavan:  Also we could, uh, give, uh, custom themes if user wants to change it. Hmm.
[32:38] Durvankur Chavan:  I think also, uh, keeping minimal text on the screen would also help, uh, make it more, uh, less, uh, distractive. Yeah.
[32:51] Durvankur Chavan:  Do you have anything to add to the UI? How should it look?
[32:54] Samarth Bhosale:  No, that is it. Yeah. You address everything, I guess.
[32:57] Durvankur Chavan:  Hmm.
[33:01] Durvankur Chavan:  Okay. Question 2.20: What is the simplest end-to-end screen sequence we can demonstrate without making user visit a separate page for every step?
[33:14] Durvankur Chavan:  Okay.
[33:20] Durvankur Chavan:  Uh, maybe, maybe the loading bar itself would, uh, be divided into a, uh, like, the circle loading bar would be divided into the steps which have been, uh, processed. So it would show the progress between each step.
[33:39] Durvankur Chavan:  Uh, so user knows if the process has been completed or not and not refresh it, uh, each time.
[33:47] Samarth Bhosale:  Yeah, also we can, uh, give, like, a timeline, a sort of a view for, uh, to just load, uh, whenever the task, exact task has been done. If it is regressive, that really helps.
[33:57] Durvankur Chavan:  Yeah. Yeah, works. Okay, let me.
[34:03] HARSH BODKHE:  It should be, like, in a connected workflow. One connected workflow.
[34:10] Durvankur Chavan:  Uh.
[34:13] HARSH BODKHE:  Rather than, uh, like, a separate dashboard with ad screens, I think.
[34:18] Durvankur Chavan:  Yeah. We, uh, we should only show it in one page, not different pages for each step. Yeah.
[34:27] Durvankur Chavan:  Okay, I'll end this, uh, layer two. I'll start layer t, uh, three until 7:00 PM.
[34:34] Samarth Bhosale:  Yeah, sure. Let's take a break then. Yeah, I have a meet right now, right?
[34:38] Samarth Bhosale:  Uh, just end the transcript.
[34:41] Durvankur Chavan:  Uh, no, I was telling I'll start the layer, uh, next layer till 7:00 PM.
[34:47] Samarth Bhosale:  Like, 15 minutes we could do layer three.
[34:50] Durvankur Chavan:  Or do you have.
[34:50] Samarth Bhosale:  Yeah, yeah, yeah.
[34:51] Durvankur Chavan:  Or.