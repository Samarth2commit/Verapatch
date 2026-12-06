# Verra Patch UI Selection

## Summary
### Flow Summary
UI idea 1 (minimal overview with left-side tabs) chosen for the initial Verra Patch demo before 9th December; target user is a general, less experienced developer, not a security engineer.

### UI Selection
- UI idea 2 (change proposed plus evidence) is more visual and detailed but could overwhelm users.
- UI idea 1 gives a simple overview, with further detail available via tabs on the left; current frontend already resembles it.
- Feedback on the demo could later justify moving toward UI idea 2.

### Purpose of the Session
- Answering the architecture questionnaire (about 100 questions, aim to finish at least 20) to support the research paper and the demo due before 9th December.
- Discussion kept in English so the transcript is easier to review later.

### Target User
- Verra Patch targets a general or newbie developer who builds with AI prompts, not a security engineer.
- Serving security engineers would require different features and components, which are not being built.
- HARSH BODKHE framed the user as a developer checking whether their code has errors that could cause security issues.

### Developer Pain Points
- Semgrep and Trivy detect issues but give no patch; Verra Patch combines their findings in one platform and uses an LLM to generate patches.
- Biggest pain after a scan: understanding the core error and the codebase, then applying a fitting remedy, which takes time and causes confusion.

### Differentiation vs Scanners and AI Assistants
- Verra Patch supplies codebase context to the fix, which a generic AI assistant lacks, and makes the workflow seamless.
- Free tools like Codex give one pattern-based fix and change files on their own.
- Verra Patch would offer two or three fix options and ask for developer confirmation at each step, showing what changes.

### Decisions Made
- UI idea 1 (illustrative wireframe, minimal overview) will be used for the initial demo.

## Transcript
[00:02] Durvankur Chavan: Hello.
[00:04] Divyansh Srivastava:  Yep.
[00:04] Samarth Bhosale:  Yep.
[00:05] Durvankur Chavan: ek second, ek second, tum log ko dikhata— Wait a minute, let me open the PDF.
[00:23] Durvankur Chavan:  Okay, share screen.
[00:34] Durvankur Chavan:  Okay, can you see?
[00:36] Divyansh Srivastava:  Yep.
[00:38] Durvankur Chavan: a, ye dekh, aisa transcribe hoga. We'll just give it to the—
[00:45] Divyansh Srivastava:  Okay.
[00:55] Durvankur Chavan:  You can see the—
[00:56] Divyansh Srivastava: just a minute, main aata hoon.
[00:59] Durvankur Chavan:  Sure. So, we're a patch deep team worksheet. Uh, which UI do you need?
[01:08] Durvankur Chavan:  Uh, did you guys select? There were two suggested.
[01:12] Durvankur Chavan:  Which one looks, uh, good? UI idea 1: illustrative wireframe, or UI idea 2: which one looks good?
[01:29] Durvankur Chavan:  Hello.
[01:30] Samarth Bhosale:  See, actually the first one is the which we went with. We kept the frontend as the first one because that was just the primary selected by our Gemini and stuff like that. Our second one is something I was reading about, so it is like, uh, the change proposed and evidence and all.
[01:48] Samarth Bhosale:  So, like, design-wise, I don't have an opinion regarding this. But the second one looks like more something visual.
[01:57] Samarth Bhosale:  We have the distinguishing factor, like, okay, let me see it again.
[02:02] Durvankur Chavan:  This one?
[02:04] Samarth Bhosale:  Yeah, this one looks good. Like, it throws a lot of details at us, so. Might be.
[02:11] Samarth Bhosale:  Design-wise, I don't have any idea, but according to the information I'm just talking about it. If you have anything, so we can go on.
[02:19] Durvankur Chavan:  I think the first one gives an overall overview. I think this is simple enough. And if you want further things, we could click the tabs on the left-hand side.
[02:29] Durvankur Chavan:  So I think the first one is good for the initial demo. If we get feedback upon this, we could improve it on, like, going to the second one.
[02:40] Samarth Bhosale:  Okay, yeah. Going minimal is actually a good option. And current frontend also looks something like this.
[02:47] Samarth Bhosale:  It is overwhelming for now, but yeah, it looks like this only. So we can go with this one.
[02:54] Durvankur Chavan:  Sure. Harsh, do you want to add something?
[02:59] Divyansh Srivastava:  Uh, no, not right now.
[03:01] Durvankur Chavan:  Sure. Okay, let's begin the—
[03:04] Divyansh Srivastava:  See, I have one doubt.
[03:05] Durvankur Chavan:  Okay.
[03:06] Divyansh Srivastava: je he PDF aahe, se aapn same jyachat add karnar aahe ka, CSS papermadhye?
[03:11] Samarth Bhosale:  Uh, guys, let's keep it in English because it will be easy for us to go through the transcribe and all. Yeah?
[03:17] Durvankur Chavan:  I can just pause it if you want.
[03:20] Samarth Bhosale:  Uh, no, no. For later, while reviewing the transcript, it will be easy for us. So even I'm taking the note that we have to keep it in English.
[03:28] Durvankur Chavan:  Yeah, yeah, sure. I did not specify that.
[03:30] Divyansh Srivastava:  Is it a brief about our research paper?
[03:34] Durvankur Chavan:  Uh, no. We are actually developing an architecture. This would be helpful in also making the research paper and also the demo we are going to make before 9th December.
[03:48] Divyansh Srivastava:  Okay, got it.
[03:50] Durvankur Chavan:  Yeah. Okay. So layer 1, questions, uh, dark 20 questions.
[03:56] Durvankur Chavan:  Product, user, and demo. Question 1.1: Who is the first person expected to use Verra patch?
[04:04] Durvankur Chavan:  An application developer, security engineer, or someone else? What are they responsible for?
[04:14] Durvankur Chavan:  Okay. Who are we building for?
[04:18] Durvankur Chavan:  So, like, security engineers we are building for, right?
[04:24] Samarth Bhosale:  Mm-hmm. For now, actually, we are not making for a security engineer.
[04:28] Durvankur Chavan:  Uh, I mean, finally, who would use our Verra patch?
[04:32] Samarth Bhosale:  Uh, we are making it for developer only. We are using the scanners and all, and then after using the scanners, he will understand whatever the issues are there in his code base and other things around that. Because keeping it for a security engineer, we are not developing it accordingly.
[04:53] Samarth Bhosale:  There might be various features, various components, in order to make it for a security engineer. So the level of whatever the security engineers understand.
[05:04] Samarth Bhosale:  So that is a whole lot of different thing. We are making for a simple developer, like a vibe coder or something.
[05:10] Samarth Bhosale:  Actually, not for a vibe coder, but yeah, for a basic developer who is developing, who is giving prompts and developing from the AI and then doing his task. So for now, what I think it is for a very newbie developer, not for a security engineer or a person at a whole different level of understanding technical stuff.
[05:31] Durvankur Chavan:  Yeah. I feel like this is for a general developer, rather than a specialized one. This is for, like, when developer uses our AI platform to generate patches in their workflow and not something super niche like network engineer and all.
[05:50] Samarth Bhosale:  Yep.
[05:53] Durvankur Chavan:  Uh, one second.
[05:57] Durvankur Chavan:  Uh, okay, sure.
[06:01] Samarth Bhosale:  Anyone else want to share something?
[06:05] Durvankur Chavan:  Harsh, do you want to add this? Add to this.
[06:11] Divyansh Srivastava: kya chal raha hai?
[06:13] Durvankur Chavan:  Uh, do you want to add to this question? And please talk in English.
[06:17] Divyansh Srivastava:  You see, screen share is not working, bro.
[06:21] Durvankur Chavan:  Uh, is the screen not visible?
[06:23] Divyansh Srivastava:  Uh, it's visible.
[06:25] Samarth Bhosale:  It's visible.
[06:26] Divyansh Srivastava:  Even your sound.
[06:28] Durvankur Chavan:  I guess—
[06:28] Divyansh Srivastava:  Let me check my internet.
[06:29] Samarth Bhosale:  Uh, just check your internet connection first. Devansh, do you want to add something in this question?
[06:36] Divyansh Srivastava:  Just give me a minute.
[06:37] Samarth Bhosale:  Yeah. What's your opinion on the question?
[06:44] Durvankur Chavan:  Who is the first person expected to use Verra patch? An application developer, security engineer, or someone else? What are their, uh, what are they responsible for?
[06:54] Durvankur Chavan:  I guess a developer. Yeah.
[06:57] Durvankur Chavan:  We also settled on that only. A normal developer who has limited knowledge, we could help them.
[07:05] HARSH BODKHE:  Developer who want to check whether their code is, like, correct or not, or whether there is any, uh, thing that is errorful. Like, that can lead to any, uh, security thing.
[07:19] Durvankur Chavan:  Okay.
[07:23] Durvankur Chavan:  Okay. Question 1.2: After Semgraph or Trivy reports an issue today, which step, uh, which steps take that person the most time or create the most confusion?
[07:37] Durvankur Chavan:  Okay. So even if Semgraph and Trivy provide a report, they are two different platforms, and we are combining their issues into one platform and generating a patch based on those.
[07:50] Durvankur Chavan:  So I think the service does not currently exist; we are creating the service. Uh, Sam, do you have something to add?
[07:59] Samarth Bhosale:  Uh, yeah. Semgraph and Trivy are the scanners. They are actually not giving the patch.
[08:03] Samarth Bhosale:  We'll use the LLM to provide us the patch, but they are the scanners who will detect exactly where the error, in various factors, where the error exactly exists. So the headache for a developer after that is understanding the exact error, the core error, and after that, understanding the entire code base and making the remedies according to the code base and understanding, personal understanding of the developer according to his level and experience in this industry.
[08:35] Samarth Bhosale:  According to that, giving the remedies and applying the patch. That is actually where most of the confusion of a developer.
[08:44] Samarth Bhosale:  Developer, like, we are making for a very general developer. So as for that, that is the most confusing part for them.
[08:51] Samarth Bhosale:  And secondly, yeah, that is the most confusing. So there is where the problem lies.
[08:58] Samarth Bhosale:  Even after knowing where the bug is, fixing the bugs actually makes a lot of time, or takes a lot of time, and there's a lot of confusion under that.
[09:08] Durvankur Chavan:  Yeah. Okay. Should I move on?
[09:13] Samarth Bhosale:  Yeah. We should ask. Like, yeah, guys, if you have something to add, just go on.
[09:18] Durvankur Chavan:  Yeah, please add. I'll ask.
[09:20] Samarth Bhosale:  Interrupt us if you have to add something. After us ending, you can just give on your opinions because everything is recorded. So keep it very fluent.
[09:29] Durvankur Chavan:  Yeah. Also, there are, like, 100 questions and we need to at least complete 20.
[09:34] Samarth Bhosale:  And really, speaking, just try, just speak something so we have something at the end that gets transcribed. We have multiple thoughts. We can give 4 thoughts and 1 question, definitely.
[09:46] Durvankur Chavan:  Yeah. Yeah, like, if you speak, it'll only get clear for you if the external asks you. You'll not be at least blank.
[09:59] Durvankur Chavan:  Hello.
[10:00] Samarth Bhosale:  Okay. Let's pass to the next question.
[10:03] Divyansh Srivastava:  Yes, let's go to the next question.
[10:05] Durvankur Chavan:  Sure, sure. Okay. What does Verra patch need to do better than a scanner dashboard or a developer asking an AI assistant to fix?
[10:16] Durvankur Chavan:  Okay. Verra patch needs to make the entire workflow seamless, propose maybe multiple patches, and also the normal AI assistant won't have the necessary context to fix the, to generate a fix.
[10:35] Durvankur Chavan:  We are giving the, we are giving the context, and upon that, the fix is generated. I think that would be the differentiator between us and, uh, between us and a scanner dashboard and an AI assistant for a fix.
[10:58] Divyansh Srivastava:  Hmm. Actually, the problem with today's free tool, not talking about the paid version, is whenever you ask for a patch or something, if there is an issue, mostly tools used to just give you one way or one particular way of solving that problem. They code, they have, like, pre-written codes or a pattern on which they provide you the solution.
[11:21] Divyansh Srivastava:  And it's not necessary that your code bases or the way you are just writing the flow should match that. So Verra patch is going to provide you a different ways and asking you to, like, remove this or, like, there are many files which you don't want to remove.
[11:36] Divyansh Srivastava:  But whenever you are just using some free tools like Codex or any other tool, they do things on their own. So Verra patch is not going to do things on their own.
[11:48] Divyansh Srivastava:  He, the, our solution is going to provide two, three certain ways, and at each step, it's going to just ask for a confirmation from the developer, providing it more visibility of what is changing and what is not.
[12:06] Durvankur Chavan:  Okay. Hello. Yeah, I think you summarized Verra patch very well.
[12:14] Durvankur Chavan:  Uh, just a second. I'll, how should I pause this?
[12:17] Durvankur Chavan:  Is there an option?

[SAME MEETING CONTINUED]
# AI Code Scanning Workflow

## Summary
### Flow Summary
First demo will target Python on a small repo with known vulnerabilities, user approval for every fix, and no cloud. Team will research Semgrep and Trivy before deciding scanner scope.

### Product Scope and Workflow
- Product is a code scanning and remediation tool, not a code generator: it scans an existing codebase, generates a patch, and opens a PR.
- HARSH BODKHE proposed a structured flow (scan, fix, recheck) with the developer able to stop at any step.
    - Durvankur Chavan argued waterfall does not fit, since scanning and fixing happen non-linearly
    - Initial pass should follow a fixed procedure: scan, extract context, apply company coding standards, then patch
- Sandbox regression testing of patches is part of the vision but too heavy for phase one.
- Durvankur Chavan and Divyansh Srivastava stressed scanning quality as critical, over 50% of the project; scanning should stand on its own if patch generation falls short.

### Accountability and Trust
- The user approves every fix and is accountable; the tool makes no changes until the user accepts them.
- AI patches cannot be fully trusted (AI may claim tests passed when they did not); the PR shows exact error location and changes so developers can verify.
- Positioned as user-first for developers and learning, not organization-first or deployment-ready.

### Scanners: Semgrep and Trivy
- Semgrep finds code issues like exposed credentials not in .gitignore or missing login rate limits; it is customizable and needs well-written rules.
- Trivy reportedly focuses on dependencies, container images and even Kubernetes clusters.
- Divyansh Srivastava suggested dropping Trivy if it duplicates Semgrep, to reduce complexity and attack surface; Samarth Bhosale preferred keeping both for now. Scanner choice depends on research.

### Demo Story
- Demo is for the 9th of December presentation to judges.
- Demo finding ideas: HTTP instead of HTTPS, credentials committed instead of gitignored.
- During scanning, show which folders and dependencies are being scanned live (like Malwarebytes), instead of a loading screen.
- If the AI provider or source control is down, show what would be sent, report the outage honestly, and escalate to a human rather than generate a risky patch.
- Start from a demo repository with known vulnerabilities; onboarding (login, repo connection) can be pre-recorded as a video fallback.
- Demo automation: scan repo, get Semgrep/Trivy report, generate patch with tests; human only approves and merges the PR.

### UI Direction
- Durvankur Chavan leans toward UI idea one; Divyansh Srivastava suggested an IDE-like view with highlighted lines and a terminal for Semgrep output.
    - Durvankur Chavan and Samarth Bhosale felt an IDE would just be another VS Code wrapper since diffs already show changes
    - Question to be revisited once the project is better understood

### Validation and Feedback
- Time/effort comparison with and without the tool needs real data; seen as marketing material for later.
- Divyansh Srivastava proposed collecting written feedback via a Google form shared on LinkedIn with developers, students and security engineers.
- Assumptions to validate: code is not business-critical if leaked, and errors lie in user code rather than external services or network health.

### Open Concerns and Process
- Divyansh Srivastava is unsure how patches will be validated without slow sandbox testing, and wants the team to agree on MVP features first.
- Examiners will likely ask how the product differs from other AI code tools; expected to be answered in later layers.
- Remaining layers: user journey and UI, architecture and internals; Divyansh Srivastava proposed future meetings of 50 minutes plus 10 minutes of summary.

### Next Steps
- (Durvankur Chavan) Generate an artifact from today's discussion defining what the product is, for team review
- (Durvankur Chavan) Share the meeting transcript and minutes with the team
- (Durvankur Chavan) Add project documents and daily minutes to a personal Git branch in the repo with commit messages
- (Durvankur Chavan) Add requested extra questions to the PDF if teammates suggest any
- (HARSH BODKHE) Research how Semgrep and Trivy work, today
- (Everyone) Review layer 2 to 5 questions and research doubts before the next meeting
- (Everyone) Research Trivy's role and decide whether to keep it alongside Semgrep

### Decisions Made
- First demo uses Python applications and small repositories; more complexity comes later
- Cloud is excluded from the first demo and kept as future scope
- No time/effort comparison table for the first prototype

## Transcript
[00:01] Durvankur Chavan: It creates the—
[00:04] Samarth Bhosale:  Not will make a different file, right?
[00:07] Durvankur Chavan:  Yeah, yeah, it's— No problem, no problem. We can attach multiple files in the transcript.
[00:11] Samarth Bhosale:  Yeah, it is— ha, it is to the one only. It is attachment for one meeting only, so it is okay. We'll look it into one by one.
[00:20] Durvankur Chavan:  Yeah, I can come back—
[00:21] Samarth Bhosale:  There is no option for pausing it, like why we're stopping—
[00:24] Durvankur Chavan:  No, I think mine does not have, because earlier this day we paused multiple times and we continued from that point itself. I don't know whether that one is—
[00:37] Samarth Bhosale:  Yeah, yeah. Okay. Could you show the question again?
[00:41] Samarth Bhosale:  Because I have a doubt of, like— Let's see the question.
[00:46] Durvankur Chavan:  Yeah. We were doing this one. 1.3.
[00:53] Samarth Bhosale:  This is some sort of UI question or what? Because it is—
[00:57] Durvankur Chavan:  No, no—
[00:58] Samarth Bhosale:  It's a dashboard over here. Because, like, if we are using Trivy or whatever the Semgraph you are using, so after the outputs from Semgraph and Trivy, it just shows something on the dashboard. So it is some sort of that question or what I'm just thinking.
[01:12] Durvankur Chavan:  No, it's asking how our as is better than that scanner, or simply asking a UI query.
[01:18] Samarth Bhosale:  No, scanner dashboard. Yeah, I think it is scanner—
[01:21] Durvankur Chavan:  Better than a scanner dash— I guess Semgraph and Trivy are under this category, like scanner dashboard type of applications.
[01:27] Samarth Bhosale:  Okay, they are into showcasing what the— where the errors are and—
[01:31] Durvankur Chavan:  Oh, what they found and all.
[01:33] Samarth Bhosale:  Or a developer asking an AI assistant for fix.
[01:36] Durvankur Chavan:  Hmm.
[01:37] Divyansh Srivastava:  I have opinion on this question.
[01:39] Durvankur Chavan:  Yeah, yeah, go ahead.
[01:40] HARSH BODKHE:  Like, we can do better in, like, not just in scanner or just in, like, doing a just AI assistant to fix it. It should be a, like, waterfall model, like a structure where a developer is responsible for each and every step, and this should be a, you know, flow and easy to understand in a dashboard. So once the scanning is done, fix is done, then retest.
[02:04] Durvankur Chavan:  Acha ha.
[02:05] Divyansh Srivastava:  Something like this. In a waterfall model.
[02:08] Durvankur Chavan:  So like one step after another—
[02:09] Samarth Bhosale:  That is actually a part of our system, but that comes in later part when we are actually, like, after giving the patch, we are working on the sandbox environment to do the regress testing of the entire system. So that is a completely different part. And developing the sandbox environment and managing all the configurations around that, actually, it is very, very much of a task.
[02:35] Samarth Bhosale:  So that is something we shouldn't be doing it right now, considering the phase one of the development. But yeah, definitely, even that is one of the part.
[02:45] Samarth Bhosale:  We are here to actually give the patch and release the PR, like giving the PR to the developer, and he will understand it, okay, okay, this why, this why the overall code is correct and all. Waterfall model, could you elaborate on what were you addressing when you said waterfall model?
[03:06] HARSH BODKHE:  I was addressing, like, there are few steps. Like first, our, like, our model will scan the code and give a, like, summary of the errors and the, like, errors only. I don't have any words to say.
[03:21] HARSH BODKHE:  And the model will give us a solution to a developer. The flow should be easy to understand to a developer.
[03:29] HARSH BODKHE:  Second thing, developer should have option to stop anywhere. Like, he should be responsible for each and every step.
[03:36] Durvankur Chavan:  Okay, so what you are telling is in the further architecture of the project. We are currently discussing user and the real problem. So what our project basically serves for.
[03:49] Durvankur Chavan:  So I guess there is a future scope where you can discuss this problem. I think we should not increase the—
[03:58] Samarth Bhosale:  See, when the developer— when the developer will approach us, the developer will approach us whenever he hits a rock bottom. So after that, he will come to us and we will scan his code base. That is the solution, right?
[04:11] Durvankur Chavan:  Hmm.
[04:11] Samarth Bhosale:  So, okay, might be few things are not clear for me.
[04:17] Durvankur Chavan:  Yeah, yeah.
[04:17] Samarth Bhosale:  If somebody has understood and can get on with my problem, could you please?
[04:23] Durvankur Chavan:  Okay, so your problem is our scanner would be the last go-to option, right?
[04:29] Samarth Bhosale:  No, actually, he says that we want a waterfall model something. Like some, the developer comes, then we'll scan his code base, then everything, everything, then the patch work and all, then sandbox and all. So, like, what waterfall model he is talking about and what is the pause and play functionality in our product.
[04:50] Durvankur Chavan:  Yeah, yeah, yeah. I just—
[04:52] Divyansh Srivastava:  The overall workflow should be like a waterfall. Like waterfall model.
[04:55] Durvankur Chavan:  Yeah, I understood, I understood both of the concerns.
[04:58] Samarth Bhosale:  There should be structured path.
[04:59] HARSH BODKHE:  There should be a structured path, and at each step, developer should be responsible for each and everything. For scanning, for getting a remediation, and fixing it.
[05:10] Samarth Bhosale:  Yeah, okay, the scanning—
[05:11] Divyansh Srivastava:  Also re-checking it.
[05:12] Durvankur Chavan:  Actually, my opinion is waterfall model don't apply in such projects because steps are not go in a linear way. It, like, if you report a bug, if suppose that Trivy or Semgraph just report a bug, and it's not a major bug, or it's something which is looking like a bug for the tool, but you put it in, like, for checking the security, you just put some random API so that in later project you are able to just check. Okay?
[05:47] Durvankur Chavan:  So I don't think we can go with a waterfall model because in waterfall model you have to complete the previous step, and then after you can go to the next step. So, like, it's more of a randomized, like, the steps are more randomized.
[06:03] Durvankur Chavan:  Like, you can scan, or you can just solve the problems of previous scan. You can just scan and you can look that these are the problems and, okay, we'll deal it with later, and you can just go to another part and then scan again.
[06:16] Durvankur Chavan:  So I think waterfall model is not going to apply on this project.
[06:21] Samarth Bhosale:  Okay.
[06:22] Durvankur Chavan:  That's my take. Like, everyone can have different opinion.
[06:25] Samarth Bhosale:  No, actually, I thought that he is talking about a structure, not specifically a waterfall model, I guess. And even, like, as you added that—
[06:34] Durvankur Chavan:  Not just—
[06:35] Divyansh Srivastava:  Yeah, as you just give a code and just fix it.
[06:37] Durvankur Chavan:  Mm-hmm.
[06:38] Samarth Bhosale:  No, as of you added, like, Devansh added that we can't go with the structure also because there are regressive tasks happening and we can, we have to go on with anything at any point of time. But yeah, at the beginning, very beginning, it has to follow the exact procedure and the protocol, whatever we are giving it. Like scanning the entire code base, then extracting the context from it, then giving the context, then understanding the company policies, then the type of coding or the, whatever the, whatever the,
[07:09] Samarth Bhosale:  what we say, JS int, something, whatever the rules we are following actually for coding and whatever the standards are being followed. So according to that, he will, the our agent or whatever it is, our LLM will provide the patch. So rather than taking it, okay, it is a structured way, but we have to go random also at some points, and that will be more helpful than following again, we are scanning the code database, then again we are giving the context.
[07:39] Samarth Bhosale:  That will be a whole lot of a task.
[07:42] Durvankur Chavan:  I have a question for all. What is, like, specifically where a patch is targeting? Like, there are two things.
[07:50] Durvankur Chavan:  One is code remediation tool and second is code generation tool. So our tool is going to generate the code patch, or it's like a supervising tool which is going to supervise your, or look after your written code, and if there is something wrong, it will point out and fix that.
[08:07] Durvankur Chavan:  Or it is going to completely generate the code from scratch. Like, what exactly where a patch is?
[08:12] Samarth Bhosale:  Yeah, yeah, yeah. So first of all, let's be very clear with that. First of all, we are using the Semgraph and Trivy, which are scanners, which will point out where the code is getting wrong.
[08:24] Samarth Bhosale:  So that is the exact block of code which is getting wrong. Some function has, we have written multiple functions, and some functions, suppose addition function is wrong.
[08:34] Samarth Bhosale:  We have used the minus sign and stuff like that. So our agent goes there, then it is just a assumption.
[08:41] Samarth Bhosale:  It is not the exact thing. I might be wrong with, I might get wrong with the words.
[08:46] Samarth Bhosale:  The Semgraph and Trivy will address that exact point, or the exact line, or the exact module where the things are going wrong. So we are using the scanners, which are already trained on a lot of data, and they are actually the industry scanners, industry level scanners, and we are directly using them.
[09:02] Samarth Bhosale:  So what our part, what our product exactly does here is, we are generating also, and we are remediating also. We are, what we are generating, we are generating the code patch which is correct.
[09:13] Samarth Bhosale:  We are using the plus sign in the A plus B expression. So we are generating over there.
[09:19] Samarth Bhosale:  We are giving the plus sign over there. And we are remediating.
[09:22] Samarth Bhosale:  Obviously, we are making the functionality accurate. So that are the, we are also using both of the things.
[09:28] Samarth Bhosale:  We are also generating the patch, and we are providing the remedy. So after remedy, we are, like, our, not we, but the product actually, what it does is, it generates the PR.
[09:38] Samarth Bhosale:  So obviously, when the PR thing comes, so there is a difference in the older version and the newer version. So definitely from this we can understand that our model or our product actually generates the code which is different and which is the patch for the code which is already present.
[09:57] Samarth Bhosale:  So we are also providing, to be very clear and concluding the thing, we are providing the remedy for our function, whatever the thing is. We are correcting it.
[10:07] Samarth Bhosale:  So while correcting, we are giving the patch. So the patch is actually the coding work, the actual line of code which we are giving to the developer, and he is getting his product, and he is getting the program running and functioning finally.
[10:22] Durvankur Chavan:  So in short, it's not a code generation tool. It's a patch fixing tool which is going to provide the fix for the faulty program or a faulty patch, right?
[10:34] Divyansh Srivastava:  Yeah. And we are going to give it the context of patch.
[10:37] Samarth Bhosale:  Yeah, we are actually generating also, no? For patching, we have to generate something and patch it.
[10:41] Durvankur Chavan:  Code generation tools are like, suppose that, I'm saying that in code generation tool, like, if you have to make a website, you just tell the tool that this is, these, these, these are my requirements, and you have to make it like that. So what my suggestion is, don't, we are not going to, like, let's not make where a patch like that. It should be more specifically towards scanning.
[11:02] Durvankur Chavan:  So I have made a similar kind of project, you know, Sam, the API scanning tool. So firstly, we should mostly focus on scanning part.
[11:12] Durvankur Chavan:  And it's not easy because although we are using scanners like Trivy and Semgraph, but we have to provide very specific scripts which can go with each and every type of project. So we have to work over that.
[11:23] Durvankur Chavan:  First thing is, the scanning part should be done very properly, and our tool is able to scan the code 99% of the time. So we have to focus on that.
[11:33] Durvankur Chavan:  And after that, the code generation, I don't think it's going to be very tough because there are a lot of model, and we can train our model by using a lot of things and available on open source. Yeah.
[11:45] Samarth Bhosale:  Yeah, actually, you point out at the thing which is necessary to be addressed, that, okay, necessary to be addressed, like, we should be focusing on the scanning part and stuff like that.
[11:59] Samarth Bhosale:  But I thought your question was, what are we actually doing? What is our functionality?
[12:04] Samarth Bhosale:  So for, to be complete.
[12:06] Durvankur Chavan:  Yeah, yeah, it's a code remediation and generation tool, in short.
[12:08] Samarth Bhosale:  We are using both models. We are also generating the thing, and we are also remediation model.
[12:15] Durvankur Chavan:  No, no, my question is, it's not going to be some, it's not going to be like a normal IDE tool in which you can just put on your requirements and it's going to generate something on their own. It's more of a code scanning and, like, remediation tool which is going to scan the pre-existing code or a part of your code, and after that, it will provide you with the solutions or the patch.
[12:38] Samarth Bhosale:  Yeah, yeah, yeah, the patch. The developer actually comes with his code base. So after that, our work comes, after that, we come into picture, our product.
[12:49] Samarth Bhosale:  Yeah, let's, if somebody has something else, or else we will go to the next one. See, after going to the, whatever architecture or whatever the, this is the, major the design part and all, after going to the architecture, then going to the internals which the Durvankur was highlighting, I thought he was pointing the thing.
[13:07] Samarth Bhosale:  That will figure out those question also. And there will be a lot of discussion.
[13:11] Samarth Bhosale:  So we can also tackle these questions in the next part.
[13:14] Durvankur Chavan:  Yeah, no problem.
[13:15] Samarth Bhosale:  So if somebody has something to speak, or we will go to the next question. Durvankur, just narrate the question and give your views.
[13:23] Durvankur Chavan:  Yeah. Harsh, do you have anything to add, or can we move?
[13:27] Samarth Bhosale:  You're not audible.
[13:29] Durvankur Chavan:  Am I? Just a second.
[13:34] Samarth Bhosale:  Chris, were you speaking something while we were in the conversation?
[13:38] Durvankur Chavan:  Yeah, see.
[13:39] Samarth Bhosale:  Because you're not audible, Durvankur.
[13:41] Durvankur Chavan:  I can see he's mute and he's speaking.
[13:43] Samarth Bhosale:  Might be.
[13:44] Durvankur Chavan:  No.
[13:47] Durvankur Chavan:  Okay, now am I?
[13:48] Divyansh Srivastava:  Yeah, yeah, you are.
[13:50] Durvankur Chavan:  My stupid mic died. Okay. Harsh, do you have anything to add, or should we continue?
[13:59] Divyansh Srivastava:  We can continue.
[14:02] Durvankur Chavan:  Okay, I was wondering why you weren't listening to me. So I stopped after a while.
[14:09] Divyansh Srivastava:  Sorry?
[14:10] Durvankur Chavan:  I wondered why you guys were not listening to me, and then I stopped.
[14:13] Samarth Bhosale:  Yeah, you were highlighting something, and I thought that you want to point something from the PDF and just address that we are tackling the same questions after a while.
[14:23] Durvankur Chavan:  Yeah, that also, I was also narrating, but yeah, sure.
[14:28] Samarth Bhosale:  Okay, let's go to the next part.
[14:30] Durvankur Chavan:  Okay, okay. The context limit will be reached. Okay, who decides whether a finding deserves a fix, and who is accountable for approving the proposed change?
[14:40] Durvankur Chavan:  I mean, the user itself is responsible for approving the fix and accountable for, accountable for the, accountable for the fix, I guess.
[14:53] Durvankur Chavan:  Yeah. I guess our app is, like, user based, so everything, every privilege level is used for the user to give.
[15:03] Durvankur Chavan:  He will only monitor what fix get generated and what fix get applied into his project.
[15:14] Durvankur Chavan:  Okay.
[15:17] Divyansh Srivastava:  Yeah. Everything should be user centric, and our model is not responsible for anything, any changes, until the customer or the user is going to accept the changes.
[15:28] Durvankur Chavan:  Approve the changes, yeah.
[15:29] Divyansh Srivastava:  Yeah.
[15:30] Samarth Bhosale:  I think this was clear at very beginning of the development phase of the.
[15:36] Durvankur Chavan:  We can go to the next question.
[15:37] Samarth Bhosale:  Yeah, yeah, we can go to the next one.
[15:39] Durvankur Chavan:  Yeah. Harsh, if you have anything to add, you can just interrupt us and speak, right?
[15:43] Samarth Bhosale:  Yeah.
[15:44] HARSH BODKHE:  Yeah, I already told you in the last question, the user should be responsible for each and every step. He should not, like, not depend on, directly on a LLM.
[15:53] Durvankur Chavan:  Yeah, yeah.
[15:54] Divyansh Srivastava:  Just take a code and just pick, give me a fix.
[15:58] Durvankur Chavan:  Yeah.
[15:58] Samarth Bhosale:  Okay.
[15:59] Durvankur Chavan:  Okay, moving forward. Question 1.5, what would make a developer distrust an AI generated security patch, even if the interface says the check passed?
[16:13] Durvankur Chavan:  I mean.
[16:16] Divyansh Srivastava:  This is the point to discuss, I guess.
[16:17] Durvankur Chavan:  Yeah.
[16:20] Durvankur Chavan:  I mean, AI has previously been monitored, seen this behavior in AI, that it says all tests are passed, and if we look one layer underneath it, there are, like, one test or two tests. So I don't think we should wholly rely on AI generated security patch.
[16:40] Durvankur Chavan:  The user needs to ask the AI if the patches are generated accurately. Also check what are the things making, making the AI to say that the patch has been generated successfully.
[16:55] Divyansh Srivastava:  And also, any AI tool is not 100% correct. So we cannot.
[17:02] Durvankur Chavan:  Yeah, there is always that uncertainty.
[17:04] Divyansh Srivastava:  Yeah. In every, each and every tool we use, the, like, they provide, like, what you can say, a thumbnail or something like AI can make mistake in it. So same goes with us.
[17:17] Samarth Bhosale:  While tackling this question, we have to also understand that trust is a very, a significantly subjective part. And trusting the AI completely or blindly for our context is not very good for even a developer. We have pointed the error and provided a fix.
[17:33] Samarth Bhosale:  Yeah, just let me talk.
[17:34] Durvankur Chavan:  No, no, no, you can continue. I'll just speak after that.
[17:36] Samarth Bhosale:  Yeah, yeah, yeah, yeah. Okay. I went off too close.
[17:42] Samarth Bhosale:  Yeah, that is a subjective part. Trust is completely subjective part.
[17:45] Samarth Bhosale:  And understanding that the developer is blindly trusting our solution. But one thing we have made very clear, we have given the exact error where the error is, why the scanners, when using the scanners, and after using them, we are also generated the patch.
[18:02] Samarth Bhosale:  So there might be some malfunctionality in patch or something. So we have provided the PR and the, what we say, the developer knows where the exact error is and what the changes AI has made.
[18:15] Samarth Bhosale:  So he can just read through the code and understand, and okay, okay, this will work or not work. And because the developer actually knows the entire context, so he just don't have to blindly trust on our AI.
[18:27] Samarth Bhosale:  We have just provided the solution, and we have highlighted the exact part where the error has been occurring, and we have provided a potential solution for the, we have potential solution or patch for the exact line of code. If there is any problem or something, or we have just, the AI has given something stupid, even then the developer can figure out.
[18:48] Samarth Bhosale:  Because we are not making for a six-year-old child. We are making for a developer.
[18:52] Samarth Bhosale:  So even he has to put on some efforts and understand the code and anything like that. And definitely, as Devansh told that, we give a toaster that don't completely depend on AI or AI can do.
[19:06] Durvankur Chavan:  Yeah, thumbnail kind of thing in the end.
[19:08] Divyansh Srivastava:  Yeah, sort of that.
[19:10] Durvankur Chavan:  Actually, this makes our 1.1 question more clear. Who is the first person accepted to use where a patch? And it's going to specifically, these are for the developers and not for the production.
[19:21] Durvankur Chavan:  I mean, these are not for the organization. Any organization cannot rely completely on our tool.
[19:27] Durvankur Chavan:  It's for the initial steps, it's for the learning purpose, and we are not making it for the deployment ready solutions.
[19:35] Samarth Bhosale:  Yeah. This is not an organization first approach. This is user first approach.
[19:40] Durvankur Chavan:  Yeah, correct.
[19:41] Speaker 5:  Whatever the user have permission within the organization, our tool can also access that. Yeah. Okay.
[19:50] Speaker 5:  Question, block.
[19:52] Durvankur Chavan:  Harsh, you want to add anything?
[19:54] HARSH BODKHE:  So there will be some moment where our product will go, like, it can give a wrong patch. Because we are, like, slightly dependent on LLM for a patch. So we, like, user can totally rely, but you can rely till 99%.
[20:14] Durvankur Chavan:  Yeah. Yeah. Okay, so moving forward, next block, the demo story.
[20:20] Durvankur Chavan:  Question 1.6, what single Semgraph finding and sample repository would make the demo easy for an audience to understand? What single Semgraph finding and sample repository?
[20:35] Durvankur Chavan:  I guess we could, for a demo.
[20:38] Divyansh Srivastava:  Unsecured APIs? Not using HTTPS, using HTTP instead.
[20:43] Durvankur Chavan:  Yeah, like, simple known, what we could say, known.
[20:49] Divyansh Srivastava:  Very basic is showing databases and credentials in the Git ignore file. Like, not writing this in Git ignore file and giving all the things in JSON or.
[21:00] Durvankur Chavan:  Yeah. Yeah, yeah, yeah. It's, I mean, it's, we should.
[21:05] Samarth Bhosale:  Guys, guys, guys, guys, we are going actually a bit wrong way. This is according to the demo. So this is, like, what demo will you provide for Semgraph to find in your repository, which is a demo repository to be given in front of the audience for them to understand the whole thing very clearly.
[21:23] Samarth Bhosale:  So I've addressed HTTP and HTTPS, actually, it's a good part. I was just clearing the context.
[21:28] Samarth Bhosale:  It is not a repository for, like, in real world. We are giving a sample repository to make the person, the audience to understand what the, what our scanners are doing and what our product is actually doing.
[21:42] Samarth Bhosale:  So I understood the context very late. So after understanding that, I was just making the context clear for you all, if in case you didn't understand that.
[21:53] Durvankur Chavan:  Yeah. So, like, for a demo, simple something that we can demo, like, our app would find this and this and this.
[22:01] Samarth Bhosale:  See, looking here, there are two questions, 1.6 and 1.7. In the first question, we have given that what your Semgraph finding. So they are challenging the Semgraph efficiencies, and also they are challenging the Trivy in the 1.7th one.
[22:14] Samarth Bhosale:  So what we have to do in this question is, the key point in this question is, we have to understand what Semgraph actually finds and what Trivy actually finds. That is the main part from where we have to grow the entire solution for this question.
[22:26] Durvankur Chavan:  Sure.
[22:27] Samarth Bhosale:  So if anybody preexistingly knows what Semgraph and Trivy actually does to our database, yeah.
[22:33] Divyansh Srivastava:  Yeah, I know about Semgraph. I don't know about Trivy. I don't have any idea about Trivy.
[22:37] Divyansh Srivastava:  So Semgraph is good at finding fault, like, good with backend related files. Mostly if you are, like, suppose that you are providing database credentials, your developer is providing database credentials and password in .exe and not, like, you are not putting it in Git ignore and Git is taking every credentials and putting it in .exe.
[22:56] Divyansh Srivastava:  So Semgraph is going to find that. Second thing, if suppose that in login API, you are not going to provide the countdown, like, after five or six attempts, it's going to block.
[23:10] Divyansh Srivastava:  So Semgraph is going to block the, like, point out these kind of things according to the script you provided.
[23:18] Durvankur Chavan:  Okay.
[23:18] Divyansh Srivastava:  It's mostly an unknown script. You have to script it very well. So the more you fine-tune the, it's like a customizable scanning tool which can be customized for your projects.
[23:30] Durvankur Chavan:  Okay.
[23:30] Divyansh Srivastava:  Yeah.
[23:33] Speaker 5:  Okay, I think we should look into more into Semgraph and Trivy and what outputs they provide. Then we could answer these questions more efficiently. We could also add at the end of the transcript what we think about this question.
[23:47] Speaker 5:  So I'll just highlight this both here itself.
[23:51] Divyansh Srivastava:  And one thing more I want to point is, we can just see, is it really important to use Trivy in our application? Because we, all of us don't know what exactly Trivy is doing in our project. So if the requirement is not very much, so we can just skip the Trivy part and go with the Semgraph.
[24:14] Divyansh Srivastava:  If it is, like, really contributing in something, we can use that. Otherwise, we can skip that.
[24:19] Divyansh Srivastava:  There is no need of using n number of tools in the project. It will just, what you can say, distribute your privacy and your.
[24:28] Durvankur Chavan:  Yeah, it will increase the surface area of attack. Yeah.
[24:30] Divyansh Srivastava:  Yeah.
[24:31] Samarth Bhosale:  See, actually, the semi-surfing, I understood that Semgraph actually handles the entire code base thing, whatever you said, the backend knowledge and all the stuff like that. And Trivy actually handles the dependencies and all. So that is the overview of what they do.
[24:47] Samarth Bhosale:  I just read one line of whatever I searched. So that is the overview.
[24:51] Samarth Bhosale:  If you have to skip the part, we can, obviously. Just adding something because I understood it.
[24:57] Durvankur Chavan:  Okay.
[24:58] HARSH BODKHE:  Yeah, we'll figure it out after reading every each and everything. Yes, as of our research about the Trivy, like, at the time of our previews and all, the Trivy is, like, morally focused on container images, like, code folders and all. And it goes till Kubernetes to find vulnerabilities.
[25:16] Samarth Bhosale:  Like, can you please elaborate? I'm not able to understand.
[25:18] HARSH BODKHE:  Like, Trivy is, like, the one advantage is, than Semgraph in a Trivy, that Trivy goes, like, scans container images, code folders. And as of I remember, in my research, it goes till Kubernetes clusters to find vulnerabilities.
[25:41] Durvankur Chavan:  Okay.
[25:42] HARSH BODKHE:  So I think Trivy is also contributing in our project. If we can go, like, if Semgraph is giving a, like, we are okay with Semgraph, then it is okay. But if Trivy is giving a, like, a better thing, if it's contributing a better way, so we can consider both.
[26:00] Divyansh Srivastava:  No, no, my point, like, my point is, it's not, there is no, what you can say.
[26:08] Durvankur Chavan:  Devansh, exactly, yeah. Your question is that if we, if that is not helpful, helpful and it is, like, excluding, we can exclude that thing. But we don't have the exact idea what Trivy is doing.
[26:20] Durvankur Chavan:  So we'll make a research and then give our opinion. That would be more better.
[26:23] Divyansh Srivastava:  Yeah.
[26:24] Durvankur Chavan:  It's not.
[26:25] Divyansh Srivastava:  I mean, there is no problem using multiple scanners, but there is no point if both of them doing the same task. I just want to say that.
[26:33] Samarth Bhosale:  Yeah, the processing and all things just get doubled and stuff like that.
[26:37] Divyansh Srivastava:  Yeah. You're relying more on the scanners and providing your data to two different scanners, which is going to make a project and dependencies more complex. So I just want to make it less dependent on any other tool.
[26:51] Samarth Bhosale:  Yeah, we have to think about optimization also in the later part.
[26:55] Divyansh Srivastava:  Yeah. So let's go with Semgraph first.
[26:58] Samarth Bhosale:  Yeah, I interrupted for that only. We shouldn't be very fixed with what we have to use or whatever it is. We can go with both for now.
[27:08] Samarth Bhosale:  After we get an idea about, there might be various scanners, right? Various scanners.
[27:13] Samarth Bhosale:  There can be Semgraph, then can be Tremweb, anything, anything in the entire world. So for now, as per our knowledge, we don't have any.
[27:21] Samarth Bhosale:  But for whatever the LLM has given, whatever the ChatGPT we have used or whatever the we have used, they have given these both. So we can go with both right now because we know only two for now.
[27:33] Samarth Bhosale:  We shouldn't be.
[27:34] Divyansh Srivastava:  Actually, the point is not about scanners. It's about requirements. We'll use multiple resources which are available according to the need of our project.
[27:44] Divyansh Srivastava:  So if it requires one scanner, we'll use one. If it requires n number of scanners, we'll use n number of scanners.
[27:49] Divyansh Srivastava:  But it depends solely on the purpose of our project and what the actual requirement is. So we'll figure it out and then we'll use tools accordingly.
[27:57] Samarth Bhosale:  We understood two things. What is, we have to learn about the two scanners and exclude or include more or less according to what our work is and what our objective for the project is.
[28:08] Divyansh Srivastava:  Yeah, so again, I'm stating it, like, for the second time key, focus on the scanning part more because it's going to be very critical for our project. Because our project mainly, like, more than 50% of our project depends on scanning. The well our project is going to scan the code base, the well we are going to produce the solution.
[28:28] Divyansh Srivastava:  And just in case, if we are not able to go very well with the patch generation part, we can just play on our scanning part because that should be very good. That part should be very crucial and very good for our project.
[28:44] Divyansh Srivastava:  We are providing scanning reports very efficiently and correctly.
[28:51] Samarth Bhosale:  You should. Let's move to the next one if somebody, if nobody has something to put on.
[28:57] Durvankur Chavan:  Yeah, we could move. Okay. So should I directly begin with 1.8 or should I at least read 1.7?
[29:05] Divyansh Srivastava:  You can go.
[29:05] Samarth Bhosale:  You can just read it because we have not read it.
[29:07] Durvankur Chavan:  Yeah.
[29:07] Samarth Bhosale:  No, we have not read it. So just read it once, then we can move to next one.
[29:11] Durvankur Chavan:  Okay, question 1.7, what Trivy dependency example should the demo show and how will it handle a report with no known fixed versions? Okay, we could look into it more after the project.
[29:25] Divyansh Srivastava:  Meet is over.
[29:26] Durvankur Chavan:  Yeah. Okay, question 1.8, what should the audience see between selecting a finding and a person reviewing the resulting PR or PR review? Okay, mouthful.
[29:54] Durvankur Chavan:  I guess there are commas missing here. So it is asking.
[30:00] Divyansh Srivastava:  That in between the process, what are the user going to see?
[30:04] Durvankur Chavan:  Selecting a finding, a person reviewing the resulting PR or PR review.
[30:13] Durvankur Chavan:  I guess it's that.
[30:15] Samarth Bhosale:  There is nothing missing. No, there is nothing missing. That is the exact sentence.
[30:20] Samarth Bhosale:  What they are trying to mean is what the audience sees. So this is a demonstration part, right?
[30:28] Samarth Bhosale:  Why is the audience being left for seeing nothing? So while the code base is being scanned and all the things, so while selecting a finding, what the actual audience, what are dashboard is showing to them?
[30:42] Samarth Bhosale:  They are just, okay, Trivy scanning, Trivy scanning, Semgraph scanning. So what are they actually seeing?
[30:46] Samarth Bhosale:  This is the visual part of our product. For selling, this is important because as per the design and all.
[30:53] Samarth Bhosale:  Yeah, in gaming also, if we see a loading screen, there is no use of that, right? We should add some.
[31:00] Divyansh Srivastava:  We can make it like.
[31:01] Samarth Bhosale:  Sorry. Yeah, yeah, yeah. Yeah, go on, go on.
[31:04] Divyansh Srivastava:  We can make it like a, like, scanning tool, like malware, but you, I guess everyone used malware, right? You guys used malware byte or any scanning tool? Why the scanning tool?
[31:16] Divyansh Srivastava:  So what it do is, like, they scan all the users' file and they put on the screen what they are scanning for now. So if they are scanning your C drive, they are showing to see you each and every component they are scanning.
[31:31] Divyansh Srivastava:  So we can go, like, we can go with that approach only. We are going to show on the screen that what exactly, which folder and which dependencies we are scanning right now.
[31:42] Samarth Bhosale:  This is a good part because the developer also knows that whatever our product is actually scanning, then rather than showing a loading screen or something. Even the LLMs do this thing, no? That we are surfing to web, what, Wikipedia, then we are surfing to something else website.
[31:57] Samarth Bhosale:  So they know that what, means the user knows that what they are actually doing. This is the audience visual part.
[32:04] Samarth Bhosale:  The entire, I think the demo story is entirely audience visual part.
[32:09] Durvankur Chavan:  Hmm.
[32:12] Samarth Bhosale:  So if something to be added, let's move to the next one if everything is clear for now.
[32:18] Durvankur Chavan:  I guess.
[32:18] Divyansh Srivastava:  Harsh, you want to add anything?
[32:23] HARSH BODKHE:  No, I don't. But you can go.
[32:25] Divyansh Srivastava:  Okay, we can go to the next part.
[32:28] Durvankur Chavan:  Okay. Question 1.9, which steps of that story need to actually execute and which may use clearly labeled sample data assimilations? Okay, this was based upon the previous question.
[32:43] Durvankur Chavan:  I guess, I guess it is all about the demo.
[32:49] Durvankur Chavan:  So I think some controlled sample would be executed and yeah.
[33:06] Samarth Bhosale:  See, the next question also address the same thing. Like, we can't show anything on the screen. Our agent is calling an AI provider, then it is showing that, okay, I'm calling ChatGPT's API and then.
[33:20] Samarth Bhosale:  So it will be a trust issue that why the developer directly can't go with the ChatGPT and all. So we have to very fabricate the illustration part and fabricate the entire output what we are showing on the dashboard.
[33:33] Samarth Bhosale:  So this is the same demo part and the audience visual part. Like, these are good questions which developers generally don't tackle because this is the front-end part overall.
[33:46] Samarth Bhosale:  So like, we are not tackling it in logical way. Just visual and all stuff like that.
[33:52] Durvankur Chavan:  I guess I also asked him to ask him that we would be making a demo upon this first version. So include some questions about that. So I guess it added these questions.
[34:04] Samarth Bhosale:  Yeah, great. It will help with presentation.
[34:06] Durvankur Chavan:  Yeah. Yeah. Okay.
[34:10] Samarth Bhosale:  Yeah, just read the questions. If somebody has, then we'll add. Because I give the summary, like, whatever the overall answer for all these three questions or five questions, whatever it is.
[34:21] Divyansh Srivastava:  Works. We can move forward.
[34:24] Durvankur Chavan:  Question 1.10, if the demo cannot call an AI provider or source control service, what fallback should still show the product honestly? Okay, if the AI provider is unavailable on that particular moment, we could always show what our app would be sending to the AI provider. Or else it could also, if it notices any service is down, it could generate a report and raise it to a human asking whether it should continue to look for the service provider availability or stop right there.
[35:05] Durvankur Chavan:  So no token get wasted and development can move forward if the services are not responding.
[35:15] Samarth Bhosale:  Yeah, this is good. Because we have something to show right now then.
[35:18] Durvankur Chavan:  Yeah.
[35:18] Samarth Bhosale:  Rather than honest text that the services has been failed something.
[35:24] Durvankur Chavan:  Yeah, yeah, yeah. We could always say that the services are unavailable instead of generating a random patch or else generating a harmful patch with limited context.
[35:38] Durvankur Chavan:  So we could always show what our limitations are there and ask for human escalation.
[35:47] Durvankur Chavan:  Do you have anything to add?
[35:52] Divyansh Srivastava:  Nope.
[35:53] HARSH BODKHE:  Nope.
[35:54] Durvankur Chavan:  Okay. Layer 1, block C, boundaries and priorities. Question 1.11, which finding categories, languages, and repository types are realistic for the first demo and which can wait?
[36:12] Durvankur Chavan:  Okay, I guess for initial demo, I think we could use Python and small repositories.
[36:22] Durvankur Chavan:  Yeah.
[36:25] HARSH BODKHE:  Yeah, I agree. We can initially go with the Python applications to show our demo on the, especially on the 9th of December's TV.
[36:39] Durvankur Chavan:  Yeah, we could add more complexity after the first demo.
[36:46] HARSH BODKHE:  So because of the less complexity, it will be easy for us to demonstrate to the judges that this was the error. This is how we fix it.
[36:54] Durvankur Chavan:  Yeah. Sure. Question, should I move?
[36:59] Samarth Bhosale:  Yeah, it was readily answered, I guess.
[37:03] Durvankur Chavan:  Yeah.
[37:03] Samarth Bhosale:  We'll keep it simple to make things simple for us.
[37:07] Durvankur Chavan:  Yeah. I guess it is asking for specifics so it does not hallucinate.
[37:11] Samarth Bhosale:  Yeah, it is actually asking for specific things, but we are not able to figure out what exactly category. I can't build up categories in my mind to actually give as an answer for this.
[37:23] Durvankur Chavan:  Yeah. At least if someone asks what language is our demo supporting, we could always answer it is only support Python or any other languages which we would have answered rather than Python. Instead of just asking the AI to make the demo and then forgetting what and going blank in front of the judges if we ask some question like this.
[37:48] Durvankur Chavan:  Do you guys understand?
[37:52] Samarth Bhosale:  Could you come again?
[37:54] Durvankur Chavan:  Okay. So I was telling that these questions help us know what we are actually building and not solely relying on the LLM to fill these answers for us. So if we did not answer Python correctly, it could have also selected any other languages which it is proficient in.
[38:14] Durvankur Chavan:  So I guess those questions help us know our product much better.
[38:19] Samarth Bhosale:  Up for now, we can go with Python because it is very vastly used by LLMs and all to provide patches or solution anything. Yeah, even this question actually requires, like, this is a great question because it is directly asking what you are showcasing.
[38:36] Durvankur Chavan:  Yeah.
[38:37] Samarth Bhosale:  What is the exact error? Yeah, what is the exact error or what are the patches? You are not actually solving a syntax error where the developer has not given a bracket or something.
[38:48] Samarth Bhosale:  Yeah, that is not our error to be fixed. I mean, that is an error to be fixed, but this is a compiler error.
[38:53] Samarth Bhosale:  The compiler will fix it itself or will provide the, the compiler will provide the sort of exact pinpoint location where the error is. We are actually solving a bigger problem rather than this.
[39:05] Durvankur Chavan:  Yeah. Okay, moving. Question 1.12, should the first demo start from an uploaded scanner report, a built-in finding, or a connected repository?
[39:20] Durvankur Chavan:  Why? Okay, we could make a demo repository with some known vulnerabilities and show the demo about our Verra patch, finding the errors, and generating a patch.
[39:39] Divyansh Srivastava:  Yeah.
[39:41] Durvankur Chavan:  Yeah. I guess simple.
[39:43] Samarth Bhosale:  See, it is asking for the, like, if we are going with the connected repository or we have to connect the whole thing again and all. So if we are doing it is a large, it is a long task, but at the same time, we are also showcasing that, yeah, we have also done that part also. And so, yeah, there are two points.
[40:02] Samarth Bhosale:  Like, if while in the demonstration, if that thing fails, if, like, some fetching from the repository fails or something like that fails, so that we have to play safer. So we must be given all thing connected and all.
[40:15] Samarth Bhosale:  Because after connecting, they will understand that, yeah, they have brought it from connection only. They have not done any magic or something.
[40:22] Samarth Bhosale:  Yeah. So that is the part.
[40:25] Samarth Bhosale:  But yeah, it is asking that what level of demo you have to show. You have to show everything from scratch or you have to build something on level one, like connecting and all, then sign in and all, then everything.
[40:37] Samarth Bhosale:  Then going to the part of the scanning and all. Because that is the hero point of our project.
[40:42] Samarth Bhosale:  We are scanning it and then we are giving the patch.
[40:44] Durvankur Chavan:  I guess.
[40:45] Samarth Bhosale:  This is the exact fix of this question.
[40:47] Durvankur Chavan:  I guess we could always skip onboarding processes or do it beforehand. I guess it was asking whether we should start the demo from a report that Semgraph provided or before that or moving before that, like from the repository when the user first discovers the error, pastes the GitHub link into the Semgraph, and then moving forward from that.
[41:08] Samarth Bhosale:  Okay, for safer part, we can also do, like, in-home the onboarding process and just give a video for that. If they actually intentionally ask and we fail at the demonstration for something and we exactly know what the error is, but at that time, we are not able to figure it out or fix over there. So we can record a video of the onboarding process of everything, the login and whatever the repository is.
[41:30] Samarth Bhosale:  So, like, nothing is to be left. That is the main part of the main point in this question.
[41:36] Durvankur Chavan:  Yeah.
[41:36] Samarth Bhosale:  Yeah. Anything else to be added?
[41:41] Divyansh Srivastava:  No, I guess.
[41:42] Durvankur Chavan:  Okay. Okay, moving forward. Question 1.13, what existing front-end element should we reuse, redesign, or leave out of the first demonstration?
[41:53] Durvankur Chavan:  I guess we could use the first idea that first UI idea and not follow the, actually, I gave this the VersaLab. So it was asking questions based on that.
[42:08] Durvankur Chavan:  So I think UI idea one is what we are going with. So yeah.
[42:18] Durvankur Chavan:  Element should be reused.
[42:22] Durvankur Chavan:  I think.
[42:23] Divyansh Srivastava:  Make it more of an ID, I would say.
[42:26] Durvankur Chavan:  ID?
[42:27] Divyansh Srivastava:  Yeah, ID with a dashboard.
[42:30] Durvankur Chavan:  So you are telling not like this.
[42:34] Divyansh Srivastava:  No.
[42:35] Durvankur Chavan:  Okay. So there is this other option, this one.
[42:43] Durvankur Chavan:  Proposed fix.
[42:45] Divyansh Srivastava:  I would say make it like an ID. So in that, we would have two, three sections. So like, suppose that you selected a patch and Verra patch finds some vulnerabilities.
[42:58] Divyansh Srivastava:  So it would point out with, like, red color or something like line the thing. Like on from line 24 to line 48.
[43:07] Durvankur Chavan:  I mean, we could always, we always have a diff of our findings and what previously was written there. So I don't think an ID is necessary because it will always be like another ID VS Code wrapper. So I don't think that.
[43:27] Samarth Bhosale:  Yeah, the developer is actually seeing the same thing again and again. He is getting, yeah, hallucinated by the code and then again coming to our dashboard and getting hallucinated again. That is the same.
[43:39] Divyansh Srivastava:  But add a code, like, ID part.
[43:43] Samarth Bhosale:  No, actually, we are giving it. We are actually giving it by marking it as priority and all. Then he will get directed to whatever the findings of our, see, just show the UI ones.
[43:54] Divyansh Srivastava:  Like, we have to provide a terminal at least because it will show everything, Semgraph findings and everything.
[44:04] Divyansh Srivastava:  We have to show it on a terminal rather than on a dashboard because it will make more sense showing it on a terminal.
[44:12] Durvankur Chavan:  Like this, you are telling?
[44:14] Divyansh Srivastava:  Yeah.
[44:16] Samarth Bhosale:  We can redirect him to the terminal if something, like.
[44:19] Divyansh Srivastava:  And Semgraph works on terminal only. It will show results on terminal or.
[44:25] Samarth Bhosale:  Okay.
[44:26] Divyansh Srivastava:  Yeah.
[44:28] Durvankur Chavan:  Okay.
[44:31] Durvankur Chavan:  We could, if we made this question once again, we could answer it once again, like, after understanding more about our project. Okay, moving forward.
[44:44] Durvankur Chavan:  Question 1.14, what must a human still decide or approve and what can Verra patch do automatically within the demo? I guess more questions are within the demo only.
[44:54] Durvankur Chavan:  Okay, so Verra patch can actually scan our repository, send the scanner repository, get a report from Semgraph and Trivi, generate a patch, and ask the human to approve the patch. I guess this would be enough for our initial demo.
[45:16] Samarth Bhosale:  Yeah, I guess we can also showcase that human is not doing the major part, like, the majority of the part, but he is doing the main part, the most significant part, which is approving. Yeah. Automation is at its peak.
[45:29] Samarth Bhosale:  Like, not peak actually, but it is under human controllable environment.
[45:34] Durvankur Chavan:  Yeah.
[45:36] HARSH BODKHE:  Because we have tackled these questions. We can accept a proposed fix and approve it. And on the other hand, Verra patch is automating the analysis thing, patching things, generating a code things, and also executing the, like, the humans have approved thing.
[45:59] Samarth Bhosale:  Yeah, we can move to the next question. We exactly know what this question means and what we are planning to answer in the presentation.
[46:06] Divyansh Srivastava:  We already tackled these questions.
[46:08] Samarth Bhosale:  Yeah, sort of. Like, it is clear in our minds what it means.
[46:13] Durvankur Chavan:  Yeah. Okay. Question.
[46:18] Divyansh Srivastava:  1.15.
[46:20] Durvankur Chavan:  1.15, what should be explicitly outside the first demo, even if it appears in the current prototype, such as policies or audit history? I mean.
[46:33] Divyansh Srivastava:  A lot of things.
[46:35] Durvankur Chavan:  Yeah, like.
[46:36] Divyansh Srivastava:  A lot of things.
[46:36] Durvankur Chavan:  Complex features, like, I think we could also, apart from demo, we could also add an organization feature, like, so I guess that would be left aside. So things like.
[46:51] HARSH BODKHE:  I think we can integrate cloud also.
[46:55] Durvankur Chavan:  Cloud?
[46:56] HARSH BODKHE:  Cloud, cloud.
[46:58] Durvankur Chavan:  Or what?
[46:58] HARSH BODKHE:  Cloud. Cloud or as we say it, like, we are, like, for demo, we are going with Python. We can propose, like, multiple languages also.
[47:09] Durvankur Chavan:  Yeah.
[47:09] Divyansh Srivastava:  But what is the use of cloud in our project?
[47:14] HARSH BODKHE:  So it will scan what before it goes to a cloud.
[47:19] Divyansh Srivastava:  If you are just, like, storing the sessions in the cloud, then it's okay. Otherwise, I don't think there is any use of using any, like, I don't think there is any need of using.
[47:30] Samarth Bhosale:  Actually, yeah, like, we can go with the cloud and stuff in the fourth, fifth prototype. Right now, for the first demonstration, we shouldn't utter the word cloud also because that's.
[47:41] Divyansh Srivastava:  See, if, yeah, and if we are using cloud now, so the main thing we have to keep in mind is cloud services aren't came for free. And the initial developer or any developer try at least a, like, 10 or 12 number of combos before agreeing on a certain patch. So.
[48:00] Durvankur Chavan:  Of course.
[48:01] Divyansh Srivastava:  We will, we are going to pushing any patch or any session on a cloud after asking the developer. They want it to store, they want to store the session or not.
[48:12] Durvankur Chavan:  I guess.
[48:12] Divyansh Srivastava:  Otherwise, using any sort of load balancer would be a good idea. Not writing anything on memory.
[48:20] Samarth Bhosale:  We can go with the, okay, sorry. We can go with the part of cloud, like, we can go with the cloud processing and stuff in the future prototypes, not for now. So that is a scope of improvement in our project, whether he, whether the, if the jury, the judge actually ask if something, like, the processing, related to processing and all, if it is a high-end processing.
[48:43] Samarth Bhosale:  Obviously, it is high-end processing. So it is, if it is like that, so what are your future provisions for this?
[48:47] Samarth Bhosale:  So we can say cloud and all, but while demonstrating, we shouldn't go because they are always into, like, okay, if he has uttered this word, so we can tackle him and stuff like that. If we don't know cloud, we shouldn't go in that domain for now.
[49:02] Divyansh Srivastava:  Yeah. If you want to say anything fancy, say Redd is not cloud, I would say.
[49:09] Durvankur Chavan:  Okay.
[49:09] HARSH BODKHE:  But in a long term, we can consider.
[49:12] Durvankur Chavan:  Yeah, long term.
[49:13] HARSH BODKHE:  In a long term.
[49:13] Divyansh Srivastava:  So we'll see. We'll see after the meeting.
[49:16] HARSH BODKHE:  We can do it.
[49:17] Samarth Bhosale:  In the block D, it is about growth now. We'll see over there. Durvankur, you stated a word organization.
[49:21] Samarth Bhosale:  What were you actually meaning?
[49:23] Durvankur Chavan:  Yeah, like, I was wondering if we could provide organizational support and we could keep it out of the demo. Like, it was, I was just framing the question so that you could understand. And then, okay.
[49:39] Samarth Bhosale:  Okay.
[49:41] Durvankur Chavan:  Okay. Question block D, success, constraints, and growth. What observable result would, question 1.16, what observable result would convince the audience that Verra patch saves useful work rather than only producing a dashboard?
[50:00] Durvankur Chavan:  Okay. I guess we could show that it automatically finds the vulnerability and generates a candidate patch with proper test.
[50:14] Durvankur Chavan:  And only thing left for the user is to click approve button and merge the PR. It would do all the things necessary beforehand.
[50:26] Durvankur Chavan:  I guess that would consider our demo to be more than just a dashboard.
[50:33] Divyansh Srivastava:  Yeah.
[50:34] Durvankur Chavan:  Yeah.
[50:39] Durvankur Chavan:  Okay. Do you have anything to add, guys?
[50:43] Durvankur Chavan:  Moving.
[50:44] Samarth Bhosale:  No, like, it is, yeah, it is, like, that is the point, yeah.
[50:48] Durvankur Chavan:  Yeah.
[50:49] Samarth Bhosale:  Nothing else to be added.
[50:51] Durvankur Chavan:  Question 1.17, how would the team compare the time and effort to prepare a reviewable fix with and without Verra patch?
[51:03] Samarth Bhosale:  This is a practical task, actually, rather than just, like, we have to compare how a team, we don't have a team yet. And our software, we don't have that also yet. That is the thing.
[51:17] Samarth Bhosale:  So yeah, we can ask the LLM how much time it will take.
[51:23] Samarth Bhosale:  We have to practically do this task rather than just making assumptions right now.
[51:29] Durvankur Chavan:  Yeah, yeah, yeah. I think we need more information to answer this question.
[51:33] Divyansh Srivastava:  It also depends on the quality of developer. If there is someone who is very experienced, he'll do it in very less time. And someone who is like us, it's going to take hours or days.
[51:45] Divyansh Srivastava:  So it's, I don't think this question has a lot of value.
[51:50] Samarth Bhosale:  I was speaking something.
[51:51] Divyansh Srivastava:  Sorry?
[51:52] Samarth Bhosale:  So yeah. No, I was actually muted. I was speaking something.
[51:56] Samarth Bhosale:  So yeah, as you stated that the experience of developer and all. So competing, like, we are competing with a team of experienced developer and things like that.
[52:05] Samarth Bhosale:  So tier one, tier two, and we are categorizing them into that thing. And while we are using our software with them.
[52:13] Samarth Bhosale:  So there will be a comparison table if the team size is five and something. So that is a tier one, tier five team, stuff like that.
[52:20] Samarth Bhosale:  And in that workspace and that environment and that code base, how our Verra patch works. So that will be a comparison table.
[52:27] Samarth Bhosale:  That will be a good illustration part considering the PPT and making.
[52:33] Divyansh Srivastava:  I don't think we require this for now. This is more of a marketing kind of thing. So I, in, like, later we, later steps, we are going to need a table for pitching our idea or just marketing our thing.
[52:48] Divyansh Srivastava:  For now, I don't think we require that.
[52:50] Samarth Bhosale:  No, we shouldn't be comparing. Yeah, okay. That is a good idea, actually.
[52:54] Samarth Bhosale:  In the first prototype, we are not competing.
[52:57] Divyansh Srivastava:  Marketing with anything. We are just proposing our solution.
[53:00] Samarth Bhosale:  What we can do, actually, what our software does.
[53:03] Divyansh Srivastava:  Exactly.
[53:04] Samarth Bhosale:  Okay, yeah, good call.
[53:05] Durvankur Chavan:  Okay. Moving. Question 1.18, what demo deadlines available scale, credentials, and budget constraint, budget constraint the first build?
[53:17] Durvankur Chavan:  I mean.
[53:19] Divyansh Srivastava:  Same, same.
[53:20] Durvankur Chavan:  It should all be limited, yeah.
[53:22] Divyansh Srivastava:  Yeah.
[53:22] Durvankur Chavan:  The budget scale.
[53:23] Divyansh Srivastava:  The same goes with this question.
[53:25] Durvankur Chavan:  Yeah. Okay.
[53:28] HARSH BODKHE:  Next one is a feedback. Should it determine whether to develop?
[53:31] Durvankur Chavan:  Question 1.19, what evidence or use of feedback should determine whether to develop the demo into a full application? I took the demo thing very seriously, I think.
[53:42] Divyansh Srivastava:  Actually, we can do something of that. It will give us a bonus point. We can propose our solution or something in a very short para and release a Google form.
[53:56] Divyansh Srivastava:  We'll just send these Google form on our LinkedIn or the experts or anyone we know. And based on their result and a small comment, we can just show the individual later that these are the.
[54:08] Durvankur Chavan:  Yeah. Yeah, our app is actually being used by people and they have mentioned.
[54:14] Divyansh Srivastava:  These are their reviews.
[54:15] Durvankur Chavan:  Yeah. We could develop it into a full application based on those reviews. Yeah, it works.
[54:22] Durvankur Chavan:  It will get us more points if not anything else.
[54:25] Divyansh Srivastava:  Actually, we all can, each one of us or any one of us can post it on LinkedIn and ask the developers or the students to just give us a review about the project idea and ask them what we can contribute and how can we make it a better solution rather than just an code generator.
[54:50] Durvankur Chavan:  Yeah, yeah, yeah.
[54:52] HARSH BODKHE:  And the security engineers can also give us a very good feedback for the demo.
[54:58] Durvankur Chavan:  Yeah.
[54:59] Divyansh Srivastava:  Collect, we can collect reviews instead of just checkbox of a Google form. It will help us more.
[55:09] Durvankur Chavan:  Okay. Okay, moving to the last.
[55:13] Samarth Bhosale:  This is getting noted, no?
[55:14] Durvankur Chavan:  Ah, yeah, yeah. Everything is getting noted. So this, you can say this, right?
[55:19] Divyansh Srivastava:  And at the end of the meeting, I'll just give you the.
[55:22] Samarth Bhosale:  Somebody just make notes if there are questions is actually.
[55:25] Divyansh Srivastava:  No, no, no. Give me the transcript. I'll make a MOM and email to everyone.
[55:30] Durvankur Chavan:  Yeah, I was recording to make an artifact out of this. Okay, I'll make the transcript out of this.
[55:35] Divyansh Srivastava:  Yeah, you just send an MOM to everyone's email, no? Everyone put their email.
[55:40] Durvankur Chavan:  Okay, okay. I'll do it later then. Yeah.
[55:44] Durvankur Chavan:  What, question 1.20, what assumptions are we making about users or security workflows that should be validated before real rollout?
[55:55] Durvankur Chavan:  That the users, okay, what assumptions?
[56:07] Durvankur Chavan:  I mean, we are assuming that the code generated is not super critical to a business, that even if it leaks, it would not hurt the business at all. I guess we are highly assuming that the code is of less importance.
[56:24] Durvankur Chavan:  Like, what would we say?
[56:31] Durvankur Chavan:  Code is of.
[56:32] Samarth Bhosale:  Actually, it is asking about the validation part. So what assumptions we are making wrong that should be validated before a real rollout. So what we are making wrong assumptions that should be corrected in our software.
[56:45] Samarth Bhosale:  This is a good question and actually a good question that jury will definitely ask that. What, okay, I'm stuck at this point.
[56:56] Divyansh Srivastava:  We can tackle it by using that form thing only. We can just collect everyone's review. We can collect reviews of expert ones who have worked on these kind of things and we are working on AI, ML, or anything or security.
[57:09] Divyansh Srivastava:  And after comparing our solution with their provided reviews, we can just make a list of the points. Like, we have these things, but industry accept these things.
[57:20] Divyansh Srivastava:  So here we are wrong and we are just making it like this.
[57:23] Durvankur Chavan:  Yeah. I guess also one assumption I would like to point out is that we are assuming that all of the errors are inside our code only and not on the external providers. Like, if there are servers not working properly in the user's organization's database and he is not able to understand that there is a different problem and he's relying on a tool to fix the error, we are highly assuming that.
[57:51] Durvankur Chavan:  So I think if we cannot fix the error, we could always ask the user to check if.
[58:00] Divyansh Srivastava:  The services are.
[58:01] Durvankur Chavan:  Yeah, rest of the health of your network is well or not. I guess that could be one assumption we are highly underestimating and we should be validated before releasing it to real users.
[58:15] Samarth Bhosale:  This is a good answer.
[58:18] Durvankur Chavan:  Okay. So the first layer is completed about the product, users, and demo. The next would be about the user journey and UI.
[58:29] Durvankur Chavan:  And the layer after that would be the architecture one. So I think we should do this tomorrow.
[58:35] Durvankur Chavan:  We'll try to complete all the layers.
[58:37] Divyansh Srivastava:  I think we should go with the architecture questions, like, a few of the architecture questions for now and then after we can connect tomorrow. It's a main part which will give us an idea of what exactly we have to search for.
[58:51] Samarth Bhosale:  I'll see. Okay, yeah, first of all, we should discuss that at the end of the day what we are taking out, what we are contributing to the project overall. Then we'll, like, architecture and part, like, till the end of the day, like, till the actual end of the day, whatever it is for 2:00 or 3:00 PM, 2:00 or 3:00 AM, what we were doing or what we were contributing to the project, that should be discussed first.
[59:13] Samarth Bhosale:  Whatever we have discussed earlier in the.
[59:15] Divyansh Srivastava:  First of all, I think, I think first, firstly, we all have to find out what exactly we are making because I have one question from everyone. Like, how we are going to tackle this? I'm not able to understand till now.
[59:28] Divyansh Srivastava:  See, it's a code generating patch. It's for pointing out the mistakes and generating the responses which are going to be valid.
[59:37] Divyansh Srivastava:  And how we are going to validate that our solution is correct or we are providing the appropriate solutions. If we are using a sandbox or a test environment and then testing that patch of code, it's going to take a lot of time.
[59:50] Divyansh Srivastava:  And how we are going to optimize that and how we are going to use an alternate rather than just testing every time. So we have to figure it out very clearly and figure it out, like, what exactly we are making.
[60:02] Divyansh Srivastava:  So I guess we have to.
[60:04] Samarth Bhosale:  Yeah, so.
[60:04] Divyansh Srivastava:  It's very hard and.
[60:07] Samarth Bhosale:  No, no, it's okay. It's okay. It's definitely okay.
[60:09] Samarth Bhosale:  But yeah, this is the research part. And to be precisely answering these questions, we have to tackle the architecture and the internals block in this.
[60:18] Samarth Bhosale:  We just have understood that what it is doing, why it is, and how it is doing, that is a different part and we will understand it in the different blocks of this same PDF. We have understood what the demonstration should look like, what the part should be included, what the database it, the, what the database should be given to our product, and then whatever the scanning part is there.
[60:39] Samarth Bhosale:  We have not tackled what Sembriq is doing or how it is doing or why it is doing that thing.
[60:45] Divyansh Srivastava:  Yeah.
[60:46] Samarth Bhosale:  That is a good question.
[60:47] Divyansh Srivastava:  My thing is.
[60:48] Samarth Bhosale:  My agenda for pointing is the, pointing this question out is
[60:53] Divyansh Srivastava:  we should sit together and firstly figure it out, like, what are the initial features or initial MVP of our product rather than just relying on ChatGPT or any kind of, like, what we AI tools for the solution. First, we each and every one of us should sit together and figure out what are the initial features which we are going to provide. Like, what are the minimum features?
[61:19] Divyansh Srivastava:  After that, it's like, it depends on our research and on our knowledge what we are going to, how we are going to increase the amount of services on how we are going to scale that.
[61:35] Durvankur Chavan:  Okay, for this, I guess there are accurate questions later in the PDF. Also, maybe in the meantime before beginning the second layer or the architecture layer, if you want to bring that first, maybe we could review the PDF personally and just tell me if you want to, if you want anything to be added so that I can create some additional questions we could attach to the PDF. Apart from that, I think you could, I can just send you the meeting link and you could ask LLM anything.
[62:15] Durvankur Chavan:  So you could know what we talked about if there is any blank gaps. And even if then you are not understanding, you could always ask in the group.
[62:25] Divyansh Srivastava:  Yeah. So what I want is before contribute, like, before distributing task or moving on with architecture or anything, all of us should agree on a single point of what exactly we are making. For now, Verra patch is something different for me, different for you, different for someone than her.
[62:44] Divyansh Srivastava:  Everyone has different knowledge of what our solution exactly is doing. So no one knows the exact flow, how, like, sorry, not how, what exactly our solution is doing.
[62:54] Divyansh Srivastava:  So I just want that everyone should agree on a single point that, yeah, this is the exact solution of our problem and this is the exact product we are making.
[63:06] Durvankur Chavan:  Okay. Based on our discussion that happened today, I'll generate an artifact which would answer this question. And if you find something wrong in that, you could always raise a question or else we could just go on about on the document if you have to change something.
[63:25] Durvankur Chavan:  Yeah, that would be okay.
[63:28] Samarth Bhosale:  So Durvankur, do one thing. Add all these documents to your personal Git branch on our project also and on our repository. So that will be good.
[63:37] Samarth Bhosale:  Like, there will be some contribution.
[63:38] Divyansh Srivastava:  Yeah, with the timeline, we should have what we exactly discussed at each step.
[63:43] Samarth Bhosale:  Yeah. And add commit messages also.
[63:46] Divyansh Srivastava:  Just don't add the whole transcript. I would suggest just add an MOM, like, what exactly we discussed on each day.
[63:53] Samarth Bhosale:  Yeah, whatever suits for you.
[63:54] Durvankur Chavan:  I guess it generates a summary. Let me check. It generates a summary like this.
[64:01] Durvankur Chavan:  Should I add this only then in the MD file?
[64:06] Samarth Bhosale:  And now hers actually add all the documents, whatever we have made in the past for our project. Just make your branch over there, then keep it adding it.
[64:15] Durvankur Chavan:  Okay.
[64:16] Divyansh Srivastava:  So there.
[64:17] HARSH BODKHE:  Once all documents are ready and CP is ready, I can add it on.
[64:21] Divyansh Srivastava:  At last.
[64:21] Samarth Bhosale:  Yeah, just go and add it.
[64:22] Divyansh Srivastava:  At last, before ending our meeting, I would like to have opinion of everyone. Like, what someone exactly have problem with Verra patch. Like, what exactly he is not able to understand in our solution for now, what we have discussed.
[64:36] Divyansh Srivastava:  And same goes with you, Durvankur, and her. I just mentioned my thing, the optimization part and how we are going to test.
[64:42] Divyansh Srivastava:  Like, you guys can continue and have.
[64:44] Samarth Bhosale:  See, actually, speaking about what I have the problem, first of all, I would like to say that what I'm clear with. I'm clear with, like, what we are trying to make. I don't, see, we don't have to get the perfect idea while we don't have.
[64:58] Samarth Bhosale:  If you are seeing with the third POV, how we can get the perfect idea of what we are making and why we are making. We have the exact problem that, okay, there is some Mukesh in Gurugram who is figuring out things, who is vibe coding and who is understanding his code base.
[65:12] Samarth Bhosale:  And after some point, he hit a roadblock actually. And then afterwards, there is nobody to, he is trying various patches by himself.
[65:21] Samarth Bhosale:  There is nobody to actually make things work. The context, the project is actually very large.
[65:26] Samarth Bhosale:  So giving the context to various LLMs and all, that is a really tedious task for him. So after that, what he does is he come to our product, he uses our product, and he gets a patch.
[65:37] Samarth Bhosale:  So that is the basic idea. We don't have to know what the Sembriq actually does with the 38 lines of code in my code base or what actually the LLM gives a patch on the 58 lines.
[65:48] Samarth Bhosale:  That is not our part right now. We don't have to be crystal clear of what we are making.
[65:53] Samarth Bhosale:  We just, for now, for the phase one, we have a rough idea. I think everybody actually has a rough idea of what we are making.
[65:59] Samarth Bhosale:  And we can explain our project for two minutes to anyone. That was the actual agenda for now.
[66:04] Samarth Bhosale:  Or somebody can explain five minutes or 10 minutes. That is not the point.
[66:08] Samarth Bhosale:  But we are at the bare minimum level of two minutes. Two-minute explanation of a project can be given by every participant in this meeting and in our team also.
[66:17] Samarth Bhosale:  So we are clear with what we are going to showcase and what exactly should be seen on our dashboard. So what parts we covered?
[66:25] Samarth Bhosale:  We covered the basic, what the demo thing is, what the presentation thing is. So now, if anybody, I guess everyone knows whatever to tackle or whatever to be shown, that thing is very clear.
[66:38] Samarth Bhosale:  So that is the thing that was the main part what we covered in the PDF and that was the main thing we will be getting. That is the main takeaway from this meeting.
[66:48] Samarth Bhosale:  Whatever we covered, that is the part we have to discuss. Whatever not covered, that is something is a mystery for us for now.
[66:55] Samarth Bhosale:  We'll discuss that later. When we'll be in the architecture block of this PDF, everything will be very clear for us and we'll proceed with great excellence in this project.
[67:08] Divyansh Srivastava:  Okay. Hers, what's your take? What do you want to say or what do you want to.
[67:11] HARSH BODKHE:  In my take, as of my understand, I have written it on a page.
[67:18] HARSH BODKHE:  Project is in a three to four steps. The first step is analyze.
[67:22] HARSH BODKHE:  Second is the patching. Third is recheck.
[67:24] HARSH BODKHE:  At every step, we are taking a human approach. User is responsible for each and every step, like analyze, patch, recheck.
[67:34] HARSH BODKHE:  Then we can say we successfully tackled that specific vulnerability. And talking about our, like, initially for our 9th of December presentation, we are to, as of our understand, we are making a demo or a prototype.
[67:52] HARSH BODKHE:  We'll start with the Python application as easy as possible. It will be easy for us to demonstrate that way.
[67:58] HARSH BODKHE:  We are using Sembri and Sembriq and Trivy as a scanner that which will be suitable for us to initially start our project. And we'll try our best to, like, show that demo is totally working.
[68:13] HARSH BODKHE:  Vulnerabilities are getting solved. So it will show us or show our product that product is trustworthy.
[68:21] HARSH BODKHE:  So developer can trust our product to find vulnerabilities and patch it. That's my rough idea.
[68:31] HARSH BODKHE:  So I just written it on a page.
[68:34] Divyansh Srivastava:  Any question you have related to project?
[68:37] HARSH BODKHE:  I have a special question on, like, how Sembriq and Trivy works. I want to research and I will do it today. How it works or.
[68:48] Divyansh Srivastava:  I think.
[68:48] HARSH BODKHE:  Like, how it looks. Will we need to find a vulnerability? I have no idea about that.
[68:55] Samarth Bhosale:  Yeah, actually as per the understandings of the project at this stage, even the questions for everyone is different. Devansh has some architecture or internal related question. Hers has some what we say, the scanner related, yeah, scanner related questions.
[69:12] Samarth Bhosale:  And Durvankur will have some different sort of questions related to demonstration or anything. So it's an open-end question for everyone.
[69:19] Samarth Bhosale:  Everyone has their own bunch of questions. So yeah, this is the takeaway from this meeting is your own questions also.
[69:25] Samarth Bhosale:  You can research on those questions because I am definite about it that the question from each and everyone will be different and they will be targeting some different thing. So even that is something we have to research and that will grow curiosity in us about this project.
[69:39] Samarth Bhosale:  So that is something I'm the one to be up what is remaining. Yeah, go on with it.
[69:44] Durvankur Chavan:  Yeah, I think the agenda of this meeting was successful. Like, we get to know our project, what we are building more deeply. Earlier, only day we used to tackle question was on the presentation day and we used to go blank.
[69:57] Durvankur Chavan:  I think that would improve henceforth. So yeah, I think moving forward with more layers, we will understand our project more deeply.
[70:07] Durvankur Chavan:  And if you have anything to add to the project or have any doubt, you could ask on the way. And even if at the end you, some of your doubts aren't clear, we could always have another meeting and discuss it.
[70:19] Durvankur Chavan:  So yeah.
[70:22] Divyansh Srivastava:  Okay. One thing which is examiner mostly going to ask is how our solution is different from any other AI tool or any other code correction.
[70:33] Durvankur Chavan:  Yeah, I was thinking about that, but I think let me just, I'm just waiting for the layer fifth to be over and then I could ask more questions about it. I think we would find an answer in layer two or three itself. So I was waiting for that.
[70:51] Durvankur Chavan:  But that question is very important. I think I would note it somewhere.
[70:57] Durvankur Chavan:  How is our different with the.
[70:59] Divyansh Srivastava:  Yeah, we are just finding solution for it, then searching for the problem related to the solution.
[71:06] Durvankur Chavan:  What else can we do? Yeah, all of the apps have been already built. What new thing we can build for the project?
[71:13] Samarth Bhosale:  See, now actually we have got a new question. Yeah, we have got a new questions actually. Earlier the question was what we are making, why we are making.
[71:21] Samarth Bhosale:  Yeah, now, yeah, why Sembriq is working, how it is actually calling the thing, how it is actually patching the whole thing. Now the questions are changing.
[71:30] Samarth Bhosale:  Now that is actually part of learning.
[71:32] Divyansh Srivastava:  Yeah. And we know that tool is for Mukesh from Gurugram.
[71:37] Samarth Bhosale:  Yeah, I understand.
[71:38] Divyansh Srivastava:  It's in the presentation.
[71:40] Samarth Bhosale:  Yeah, we'll use it definitely.
[71:43] Divyansh Srivastava:  Sure.
[71:43] Samarth Bhosale:  See, we have to, yeah, and like, what is the task for the day? If anybody.
[71:49] Durvankur Chavan:  Okay, so I'll tell. Just if you have any doubt, you could research it yourself. I will provide you the transcript.
[71:56] Durvankur Chavan:  If you have anything doubtful from this meeting, you could just ask your LLM to review the transcripts and answer your questions. Also, moving for layer two, three, four, and five, you could just review the questions.
[72:10] Durvankur Chavan:  And if you find anything, you could research about it beforehand. So you could be, we could move through the meeting much quicker next time.
[72:18] Durvankur Chavan:  And one thing, this should not take two hours of time actually. But yeah, this was the first time, so it's fine.
[72:28] Durvankur Chavan:  This made us realize our project and what we did not understand about the project. So yeah, we could try to move forward because there are more four layers.
[72:39] Durvankur Chavan:  We cannot have, we don't have time to spend on this.
[72:43] Divyansh Srivastava:  We'll just give 50 minutes of the time for meeting and 10 minutes for the summary of what we have discussed. Not more than that.
[72:50] Durvankur Chavan:  Yeah.
[72:50] Divyansh Srivastava:  On the next time.
[72:51] Durvankur Chavan:  Because, okay, should I, do you have anything to add? Should I close the note taker?
[72:57] Samarth Bhosale:  Actually, the irony is such that these were the easy questions. And yeah, you can close it, obviously. And the.

